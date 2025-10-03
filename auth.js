// auth.js
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("./models/User");

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  User.findById(id)
    .then((user) => done(null, user))
    .catch(done);
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        process.env.GOOGLE_REDIRECT_URI ||
        "http://localhost:3000/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id });
        if (!user) {
          user = new User({
            googleId: profile.id,
            name: profile.displayName,
            email:
              profile.emails && profile.emails[0]
                ? profile.emails[0].value
                : undefined,
          });
          await user.save();
        } else {
          // update name/email if changed
          const updated = {};
          if (user.name !== profile.displayName)
            updated.name = profile.displayName;
          const email =
            profile.emails && profile.emails[0]
              ? profile.emails[0].value
              : undefined;
          if (email && user.email !== email) updated.email = email;
          if (Object.keys(updated).length)
            await User.findByIdAndUpdate(user.id, updated);
        }
        done(null, user);
      } catch (err) {
        done(err, null);
      }
    }
  )
);
