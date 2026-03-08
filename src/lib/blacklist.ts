// src/lib/blacklist.ts

export const BLACKLISTED_HOSTNAMES = new Set([
  // Local development
  'localhost',
  '127.0.0.1',

  // Government sites (examples)
  'gov',
  'mil',
  
  // Banking and finance (examples - add specific domains)
  'paypal.com',
  'stripe.com',

  // Common sensitive services
  'accounts.google.com',
  'login.live.com',
  'appleid.apple.com',

  // Chrome-specific pages
  'newtab',
  'extensions',
]);

// Function to check if a hostname is blacklisted or a subdomain of a blacklisted domain
export const isBlacklisted = (hostname: string): boolean => {
  if (BLACKLISTED_HOSTNAMES.has(hostname)) {
    return true;
  }
  // Check for subdomain
  for (const blacklisted of BLACKLISTED_HOSTNAMES) {
    if (hostname.endsWith(`.${blacklisted}`)) {
      // check for .gov or .mil
      if(blacklisted === "gov" || blacklisted === "mil"){
        return true
      }
      return true;
    }
  }

  return false;
};
