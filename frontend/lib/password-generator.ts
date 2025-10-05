export interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeSimilar: boolean;
}

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const SIMILAR_CHARS = 'il1Lo0O';

function removeSimilarChars(str: string): string {
  return str.split('').filter(char => !SIMILAR_CHARS.includes(char)).join('');
}

export function generatePassword(options: PasswordOptions): string {
  let charset = '';

  if (options.includeUppercase) {
    charset += options.excludeSimilar ? removeSimilarChars(UPPERCASE) : UPPERCASE;
  }
  if (options.includeLowercase) {
    charset += options.excludeSimilar ? removeSimilarChars(LOWERCASE) : LOWERCASE;
  }
  if (options.includeNumbers) {
    charset += options.excludeSimilar ? removeSimilarChars(NUMBERS) : NUMBERS;
  }
  if (options.includeSymbols) {
    charset += SYMBOLS;
  }

  if (charset.length === 0) {
    throw new Error('At least one character type must be selected');
  }

  let password = '';
  const array = new Uint32Array(options.length);
  crypto.getRandomValues(array);

  for (let i = 0; i < options.length; i++) {
    password += charset[array[i] % charset.length];
  }

  return password;
}

export function calculatePasswordStrength(password: string): {
  score: number;
  label: string;
  color: string;
} {
  let score = 0;

  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];

  const index = Math.min(Math.floor(score / 1.4), 4);

  return {
    score,
    label: labels[index],
    color: colors[index]
  };
}
