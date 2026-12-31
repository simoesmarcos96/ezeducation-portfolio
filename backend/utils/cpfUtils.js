const crypto = require("crypto");

// Validar CPF
function validarCPF(cpf) {
  if (typeof cpf !== "string") return false;

  const numeros = cpf.replace(/[.-]/g, "");

  if (!/^\d{11}$/.test(numeros)) return false;
  if (/^(\d)\1{10}$/.test(numeros)) return false;

  for (let tamanho = 9; tamanho <= 10; tamanho++) {
    let soma = 0;

    for (let i = 0; i < tamanho; i++) {
      soma += Number(numeros[i]) * (tamanho + 1 - i);
    }

    const resto = (soma * 10) % 11;
    const digito = resto === 10 ? 0 : resto;

    if (digito !== Number(numeros[tamanho])) {
      return false;
    }
  }

  return true;
}

// Verificar configuração das chaves
if (!process.env.CPF_ENCRYPTION_KEY || !process.env.CPF_HMAC_KEY) {
  throw new Error("Chaves de proteção do CPF não configuradas.");
}

// Criptografar CPF e gerar hash
function protegerCPF(cpf) {
  const chaveCriptografia = Buffer.from(
    process.env.CPF_ENCRYPTION_KEY,
    "hex"
  );

  const chaveHmac = Buffer.from(
    process.env.CPF_HMAC_KEY,
    "hex"
  );

  if (chaveCriptografia.length !== 32 || chaveHmac.length !== 32) {
    throw new Error("Chaves de proteção do CPF inválidas.");
  }

  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    chaveCriptografia,
    iv
  );

  const conteudoCriptografado = Buffer.concat([
    cipher.update(cpf, "utf8"),
    cipher.final()
  ]);

  const tag = cipher.getAuthTag();

  const cpfCriptografado = [
    iv.toString("hex"),
    tag.toString("hex"),
    conteudoCriptografado.toString("hex")
  ].join(":");

  const cpfHash = crypto
    .createHmac("sha256", chaveHmac)
    .update(cpf)
    .digest("hex");

  return { cpfCriptografado, cpfHash };
}


function descriptografarCPF(cpfCriptografado) {
  const chave = Buffer.from(
    process.env.CPF_ENCRYPTION_KEY,
    "hex"
  );

  if (chave.length !== 32) {
    throw new Error("Chave de criptografia do CPF inválida.");
  }

  const [ivHex, tagHex, conteudoHex] = cpfCriptografado.split(":");

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    chave,
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  const cpf = Buffer.concat([
    decipher.update(Buffer.from(conteudoHex, "hex")),
    decipher.final()
  ]);

  return cpf.toString("utf8");
}


module.exports = {
  validarCPF,
  protegerCPF,
  descriptografarCPF
};