/**
 * Resolves the API URL dynamically depending on the execution environment.
 * If running on localhost, it points to the local backend port 5000.
 * In a deployed/Vercel environment, it uses relative URLs to route through Vercel Services rewrites.
 */
export const getApiUrl = (path: string): string => {
  const base = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? ''
    : 'http://localhost:5000';
  
  const formattedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${formattedPath}`;
};
