const ITERATIONS = 250000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;

const plainText = document.getElementById('plainText');
const encryptPassword = document.getElementById('encryptPassword');
const encryptedOutput = document.getElementById('encryptedOutput');
const cipherText = document.getElementById('cipherText');
const decryptPassword = document.getElementById('decryptPassword');
const decryptedOutput = document.getElementById('decryptedOutput');
const toast = document.getElementById('toast');

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  toast.style.borderColor = isError ? 'rgba(248, 113, 113, 0.35)' : 'rgba(52, 211, 153, 0.3)';
  toast.style.color = isError ? '#fecaca' : '#d1fae5';

  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2600);
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptText(text, password) {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveKey(password, salt);

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(text)
  );

  const payload = {
    salt: arrayBufferToBase64(salt),
    iv: arrayBufferToBase64(iv),
    data: arrayBufferToBase64(encrypted)
  };

  return btoa(JSON.stringify(payload));
}

async function decryptText(payloadBase64, password) {
  const decoded = atob(payloadBase64.trim());
  const payload = JSON.parse(decoded);

  if (!payload.salt || !payload.iv || !payload.data) {
    throw new Error('Invalid encrypted payload format.');
  }

  const salt = base64ToUint8Array(payload.salt);
  const iv = base64ToUint8Array(payload.iv);
  const data = base64ToUint8Array(payload.data);
  const key = await deriveKey(password, salt);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  return new TextDecoder().decode(decrypted);
}

async function copyText(value, successMessage) {
  if (!value) {
    showToast('Nothing to copy.', true);
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    showToast(successMessage);
  } catch {
    showToast('Clipboard access failed.', true);
  }
}

document.getElementById('encryptBtn').addEventListener('click', async () => {
  const text = plainText.value.trim();
  const password = encryptPassword.value;

  if (!text || !password) {
    showToast('Enter both text and password for encryption.', true);
    return;
  }

  try {
    encryptedOutput.value = 'Encrypting...';
    const result = await encryptText(text, password);
    encryptedOutput.value = result;
    cipherText.value = result;
    showToast('Text encrypted successfully 🔐');
  } catch (error) {
    encryptedOutput.value = '';
    showToast(error.message || 'Encryption failed.', true);
  }
});

document.getElementById('decryptBtn').addEventListener('click', async () => {
  const input = cipherText.value.trim();
  const password = decryptPassword.value;

  if (!input || !password) {
    showToast('Enter encrypted text and password for decryption.', true);
    return;
  }

  try {
    decryptedOutput.value = 'Decrypting...';
    const result = await decryptText(input, password);
    decryptedOutput.value = result;
    showToast('Text decrypted successfully 🔓');
  } catch {
    decryptedOutput.value = '';
    showToast('Decryption failed. Check the password or encrypted input.', true);
  }
});

document.getElementById('copyEncryptedBtn').addEventListener('click', () => {
  copyText(encryptedOutput.value, 'Encrypted output copied 📋');
});

document.getElementById('copyDecryptedBtn').addEventListener('click', () => {
  copyText(decryptedOutput.value, 'Decrypted output copied 📋');
});

document.getElementById('clearEncryptBtn').addEventListener('click', () => {
  plainText.value = '';
  encryptPassword.value = '';
  encryptedOutput.value = '';
  showToast('Encryption section cleared.');
});

document.getElementById('clearDecryptBtn').addEventListener('click', () => {
  cipherText.value = '';
  decryptPassword.value = '';
  decryptedOutput.value = '';
  showToast('Decryption section cleared.');
});

document.querySelectorAll('.toggle-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.target);
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    button.textContent = isPassword ? 'Hide' : 'Show';
  });
});
