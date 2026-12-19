/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: { root: import.meta.dirname },
  agentRules: false,
  // The black N / "default" badge is not Dante product copy.
  devIndicators: false,
};
