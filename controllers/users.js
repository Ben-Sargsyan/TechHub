import HttpErrors from "http-errors";
import _ from 'lodash';
import Users from '../models/Users.js';
import {google} from 'googleapis';

import sendEmail from '../services/email.js';
import oauth2Client from "../config/google.js";
import {DATEONLY} from "sequelize";

function generate() {
    return Math.ceil(100000 + Math.random() * 900000);
}

export default {
    async register(req, res, next) {
        try {
            const {name, email, password, birthDate} = req.body;

            const existingEmail = await Users.findOne({
                where: {
                    email,
                },
            });

            if (!_.isEmpty(existingEmail)) {
                throw new HttpErrors(402, {
                    errors: {
                        message: 'Email already in use',
                    },
                });
            }

            const activationToken = generate();

            const user = await Users.create({
                name,
                email,
                password,
                birthDate,
                activationToken,
            });

            req.session.verifyEmail = user.email;

            await sendEmail({
                to: email,
                subject: 'Please activate your email address',
                template: 'register',
                data: {
                    code: activationToken,
                },
            });

            const userData = user.toJSON();

            delete userData.password;
            delete userData.activationToken;

            res.status(200).json({
                message: 'User registered successfully, please activate your email address',
                userData,
            });
        } catch (e) {
            next(e);
        }
    },

    async activate(req, res, next) {
        try {
            const {activationToken} = req.body;

            const user = await Users.findOne({
                where: {
                    activationToken,
                },
            });

            if (!user || !activationToken || user.activationToken !== activationToken) {
                throw new HttpErrors(422, {
                    errors: {
                        message: 'Invalid activation token',
                    },
                });
            } else {
                await user.update({
                    status: 'active',
                    activationToken: null,
                });
            }

            res.status(200).json({
                message: 'Your email address activated successfully.',
            });
        } catch (e) {
            next(e);
        }
    },

    async login(req, res, next) {
        try {
            const {email, password} = req.body;

            const user = await Users.findOne({
                where: {
                    email,
                },
            });

            if (!user || user.password !== Users.hashPassword(password)) {
                throw new HttpErrors(422, {
                    errors: {
                        message: 'Invalid email or password',
                    },
                });
            }

            if (user.status !== 'active') {
                throw new HttpErrors(401, {
                    errors: {
                        message: 'Please activate your email address',
                    },
                });
            }

            req.session.user = {
                id: user.id,
                email: user.email,
                role: user.role,
                username: user.name,
            };

            console.log('LOGIN SESSION:', req.session.user);

            const userData = user.toJSON();

            delete userData.activationToken;
            delete userData.password;

            res.status(200).json({
                message: 'Logged in',
                userData,
            });
        } catch (e) {
            next(e);
        }
    },

    async logout(req, res, next) {
        try {
            req.session.destroy((err) => {
                if (err) {
                    next(err);
                    return;
                }

                res.clearCookie('cookie.sid');

                res.status(200).json({
                    message: 'Logged out',
                });
            });
        } catch (e) {
            next(e);
        }
    },

    async profile(req, res, next) {
        try {
            if (!req.session.user) {
                throw new HttpErrors(401, {
                    errors: {
                        message: 'Unauthorized',
                    },
                });
            }

            const user = await Users.findByPk(req.session.user.id);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Users not found',
                    },
                });
            }

            const userData = user.toJSON();

            delete userData.password;
            delete userData.activationToken;

            res.status(200).json({
                message: 'Profile',
                userData,
            });
        } catch (e) {
            next(e);
        }
    },

    async uploadAvatar(req, res, next) {
        try {
            const user = await Users.findByPk(req.session.user.id);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Users not found',
                    },
                });
            }

            user.avatar = `/media/${req.file.filename}`;
            await user.save();

            res.status(200).json({avatar: user.avatar});
        } catch (e) {
            next(e);
        }
    },

    async googleCallback(req, res, next) {
        try {
            const {code} = req.query;

            const {tokens} = await oauth2Client.getToken(code);

            oauth2Client.setCredentials(tokens);

            const oauth2 = google.oauth2({
                auth: oauth2Client,
                version: 'v2',
            });

            const {data} = await oauth2.userinfo.get();

            let user = await Users.findOne({
                where: {
                    googleId: data.id,
                },
            });

            if (!user) {
                user = await Users.findOne({
                    where: {
                        email: data.email,
                    },
                });

                if (user) {
                    user.googleId = data.id;
                    user.avatar = data.picture;

                    await user.save();
                }
            }

            if (!user) {
                user = await Users.create({
                    googleId: data.id,
                    name: data.name,
                    email: data.email,
                    birthDate: new DATEONLY(),
                    password: 'qwerty',
                    avatar: data.picture,
                    status: 'active',
                });
            }

            req.session.user = {
                id: user.id,
                email: user.email,
                username: user.name,
            };

            await req.session.save();

            res.redirect('/');
        } catch (e) {
            next(e);
        }
    },

    async resendCode(req, res, next) {
        try {
            const email = req.session.verifyEmail;

            if (!email) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Email not found',
                    },
                });
            }

            const activationToken = generate();

            await Users.update(
                {
                    activationToken: activationToken,
                },
                {
                    where: {
                        email,
                    }
                }
            );

            await sendEmail({
                to: email,
                subject: 'Please activate your email address',
                template: 'register',
                data: {
                    code: activationToken,
                },
            });

            res.status(200).json({
                message: 'Verification code sent',
            });
        } catch (e) {
            next(e);
        }
    },

    async sendResetCodeForPassword(req, res, next) {
        try {
            const {email} = req.body;

            const user = await Users.findOne({
                where: {
                    email,
                },
            });

            req.session.resetEmail = email;

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Email not found',
                    },
                });
            }

            if (!email) {
                throw new HttpErrors(422, {
                    errors: {
                        message: "Email is required",
                    },
                });
            }

            const resetToken = generate();

            user.resetToken = resetToken;

            await user.save();

            await sendEmail({
                to: email,
                subject: 'Your six-digit password reset code',
                template: 'forgot-password',
                data: {
                    code: resetToken,
                },
            });

            res.status(200).json({
                message: 'Verification code sent',
            });
        } catch (e) {
            next(e);
        }
    },

    async resetCodeCheck(req, res, next) {
        try {
            const {resetToken} = req.body;

            const user = await Users.findOne({
                where: {
                    resetToken,
                },
            });

            if (!user || !resetToken || user.resetToken !== resetToken) {
                throw new HttpErrors(422, {
                    errors: {
                        message: 'Invalid reset token',
                    },
                });
            } else {
                await user.update({
                    resetToken: null,
                });
            }

            res.status(200).json({
                message: 'Successfully.',
            });
        } catch (e) {
            next(e);
        }
    },

    async resendResetCode(req, res, next) {
        try {
            const email = req.session.resetEmail;

            if (!email) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Email not found',
                    },
                });
            }

            const resetToken = generate();

            await Users.update(
                {
                    resetToken: resetToken,
                },
                {
                    where: {
                        email,
                    },
                },
            );

            await sendEmail({
                to: email,
                subject: 'Your six-digit password reset code',
                template: 'forgot-password',
                data: {
                    code: resetToken,
                },
            });

            res.status(200).json({
                message: 'Verification code sent',
            });
        } catch (e) {
            next(e);
        }
    },

    async newPassword(req, res, next) {
        try {
            const {password} = req.body;

            const email = req.session.resetEmail;

            const user = await Users.findOne({
                where: {
                    email,
                },
            });

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Email not found',
                    },
                });
            }

            await user.update({
                password: password,
            });

            await user.save();

            res.status(200).json({
                message: 'Password updated successfully.',
            });
        } catch (e) {
            next(e);
        }
    },

    async profilePhone(req, res, next) {
        try {
            const {phoneNumber} = req.body;

            if (!phoneNumber) {
                throw new HttpErrors(422, {
                    errors: {
                        message: 'Phone number is required',
                    },
                });
            }

            const user = await Users.findByPk(req.session.user.id);

            if (!user) {
                throw new HttpErrors(401, {
                    errors: {
                        message: 'Unauthorized',
                    },
                });
            }

            user.phoneNumber = phoneNumber;

            await user.save();

            res.status(200).json({
                message: 'Successfully.',
            });
        } catch (e) {
            next(e);
        }
    },

    async userDataUpdate(req, res, next) {
        try {
            const {...data} = req.body;

            const user = await Users.findByPk(req.session.user.id);

            if (!user) {
                throw new HttpErrors(401, {
                    errors: {
                        message: 'Unauthorized',
                    },
                });
            }

            await user.update({...data});

            res.status(200).json({
                message: 'Successfully.',
            })
        } catch (e) {
            next(e);
        }
    },

    async getAll(req, res, next) {
      try {
          const page = Number(req.query.page) || 1;
          const limit = Number(req.query.limit) || 10;

          const offset = (page - 1) * limit;

          const {rows, count} = await Users.findAndCountAll({
              limit,
              offset,
              order: [['id', 'DESC']],
          });

          const users = rows.map(row => {
              const user = row.toJSON();

              delete user.password;
              delete user.googleId;
              delete user.activationToken;
              delete user.resetToken;

              return user;
          });

          res.status(200).json({
              users,
              pagination: {
                  total: count,
                  page,
                  limit,
                  totalPages: Math.ceil(count / limit),
              },
          });
      } catch (e) {
          next(e);
      }
    },

    async getById(req, res, next) {
        try {
            const {id} = req.params;

            const user = await Users.findByPk(id);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Users not found',
                    },
                });
            }

            const userData = user.toJSON();

            delete userData.password;
            delete userData.activationToken;
            delete userData.resetToken;

            res.status(200).json({
                userData,
            });
        } catch (e) {
            next(e);
        }
    },

    async userBanned(req, res, next) {
        try {
            const {id} = req.body;

            const user = await Users.findByPk(id);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'User not found',
                    },
                });
            }

            if (user.accountStatus === 'active') {
                user.accountStatus = 'banned';
                await user.save();
            } else {
                user.accountStatus = 'active';
                await user.save();
            }

            res.status(200).json({
                message: 'Successfully.',
            });
        } catch (e) {
            next(e);
        }
    },

    async delete(req, res, next) {
        try {
            const {id} = req.body;

            const user = await Users.findByPk(id);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'User not found',
                    },
                });
            }

            await user.destroy();

            res.status(200).json({
                message: 'Successfully.',
            });
        } catch (e) {
            next(e);
        }
    }
}

