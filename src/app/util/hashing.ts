/* istanbul ignore next */
export async function generateSHA256(input: string): Promise<string> {
  try {
    // Check if Web Crypto API is available
    if (!crypto.subtle) {
      throw new Error('Web Crypto API is not supported in this environment.');
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join(''); // Convert bytes to hex string

    return hashHex; // Return the hash as a hex string
  } catch (error) {
    console.error('Error generating SHA-256 hash:', error);
    return ""
  }
}
