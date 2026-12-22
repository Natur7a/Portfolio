import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  outputFileTracingRoot: __dirname,
  // Work, education and the project list are sections of the home page now. Old links still land in the right place.
  redirects: async () => [
    { source: "/Explore", destination: "/", permanent: false },
    { source: "/Projects", destination: "/#projects", permanent: false },
    { source: "/Experience", destination: "/#roles", permanent: false },
    { source: "/Education", destination: "/#education", permanent: false },
    { source: "/Research", destination: "/Research/ai-driven-code-sustainability", permanent: false },
  ],
}

export default nextConfig
