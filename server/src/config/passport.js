import passport from "passport";
import { Strategy as GoogleTokenStrategy } from "passport-google-id-token";
import Customer from "../models/customer.model.js";

passport.use(
  new GoogleTokenStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://192.168.43.237:5000/api/auth/google/callback",
    },
    async (parsedToken, googleId, done) => {
      try {
        const { email, name, picture } = parsedToken.payload;

        let user = await Customer.findOne({ email });

        if (!user) {
          user = await Customer.create({
            email,
            name,
            avatar: picture,
            googleId,
          });
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

export default passport;
