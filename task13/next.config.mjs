/** @type {import('next').NextConfig} */
const nextConfig = {
  // better-sqlite3 — нативный модуль, его нельзя бандлить webpack'ом
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
