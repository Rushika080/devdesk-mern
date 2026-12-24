export const COOKIE_NAME = 'token';
export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// A function, so NODE_ENV is read after the environment has loaded
export const cookieOptions = () => ({
  httpOnly: true, // page scripts cannot read the token
  sameSite: 'lax', // not sent on cross-site POST, PATCH or DELETE
  secure: process.env.NODE_ENV === 'production', // HTTPS only when deployed
  path: '/',
});
