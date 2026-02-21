const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const User = require('../models/user');

const configurePassport = () => {
    // Google Strategy
    if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
        passport.use(new GoogleStrategy({
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "/api/auth/google/callback",
            proxy: true
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ googleId: profile.id });
                if (!user) {
                    user = await User.findOne({ email: profile.emails[0].value });
                    if (user) {
                        user.googleId = profile.id;
                        user.isSocial = true;
                        user.provider = 'google';
                        await user.save();
                    } else {
                        user = await User.create({
                            name: profile.displayName,
                            email: profile.emails[0].value,
                            googleId: profile.id,
                            avatar: profile.photos[0]?.value,
                            isSocial: true,
                            provider: 'google'
                        });
                    }
                }
                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }));
    } else {
        console.warn('Google OAuth credentials missing. Google login will not work.');
    }

    // Facebook Strategy
    if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
        passport.use(new FacebookStrategy({
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: "/api/auth/facebook/callback",
            profileFields: ['id', 'displayName', 'photos', 'email'],
            proxy: true
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ facebookId: profile.id });
                if (!user) {
                    user = await User.findOne({ email: profile.emails ? profile.emails[0].value : null });
                    if (user) {
                        user.facebookId = profile.id;
                        user.isSocial = true;
                        user.provider = 'facebook';
                        await user.save();
                    } else {
                        user = await User.create({
                            name: profile.displayName,
                            email: profile.emails ? profile.emails[0].value : `${profile.id}@facebook.user`,
                            facebookId: profile.id,
                            avatar: profile.photos ? profile.photos[0].value : '',
                            isSocial: true,
                            provider: 'facebook'
                        });
                    }
                }
                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }));
    } else {
        console.warn('Facebook OAuth credentials missing. Facebook login will not work.');
    }

    // GitHub Strategy
    if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
        passport.use(new GitHubStrategy({
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: "/api/auth/github/callback",
            proxy: true
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                let user = await User.findOne({ githubId: profile.id });
                if (!user) {
                    user = await User.findOne({ email: profile.emails ? profile.emails[0].value : null });
                    if (user) {
                        user.githubId = profile.id;
                        user.isSocial = true;
                        user.provider = 'github';
                        await user.save();
                    } else {
                        user = await User.create({
                            name: profile.displayName || profile.username,
                            email: profile.emails ? profile.emails[0].value : `${profile.id}@github.user`,
                            githubId: profile.id,
                            avatar: profile.photos ? profile.photos[0].value : '',
                            isSocial: true,
                            provider: 'github'
                        });
                    }
                }
                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }));
    } else {
        console.warn('GitHub OAuth credentials missing. GitHub login will not work.');
    }

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err, null);
        }
    });
};

module.exports = configurePassport;
