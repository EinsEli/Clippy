import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	output: "standalone",
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "**.steamgriddb.com",
			},
			{
				protocol: "https",
				hostname: "drive.google.com",
				pathname: "/thumbnail",
			},
		],
	},
};

export default nextConfig;
