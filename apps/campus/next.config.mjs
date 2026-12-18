/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: { root: import.meta.dirname },
  agentRules: false,
};
