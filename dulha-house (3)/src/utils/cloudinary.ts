/**
 * Optimizes Cloudinary image delivery by inserting f_auto,q_auto transformations
 * and ensuring secure HTTPS protocol.
 */
export function optimizeCloudinaryUrl(url: string, width?: number): string {
  if (!url) return 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200';
  
  // Ensure HTTPS
  let secureUrl = url.trim().replace(/^http:\/\//gi, 'https://');
  
  if (secureUrl.includes('cloudinary.com') && secureUrl.includes('/image/upload/')) {
    const parts = secureUrl.split('/image/upload/');
    if (parts.length === 2) {
      const autoParams = ['f_auto', 'q_auto'];
      if (width) {
        autoParams.push(`w_${width}`);
        autoParams.push('c_limit');
      }
      const transform = autoParams.join(',');
      
      // Prevent duplicating transformations if already present
      if (!parts[1].includes('f_auto') && !parts[1].includes('q_auto')) {
        return `${parts[0]}/image/upload/${transform}/${parts[1]}`;
      }
    }
  }
  return secureUrl;
}
