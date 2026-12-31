/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    // ビルドごとに変わる値。Service Workerのキャッシュを新しいビルドで入れ替えるために使う
    NEXT_PUBLIC_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now()),
  },
  // 旧URL（/event/<id>）からの転送
  async redirects() {
    const id = ":id([0-9a-fA-F-]{36})";
    return [
      { source: `/event/${id}`, destination: "/event?id=:id", permanent: true },
      { source: `/event/${id}/roulette`, destination: "/event/roulette?id=:id", permanent: true },
    ];
  },
};

export default nextConfig;
