function validarSenhaForte(senha) {
  return (
    typeof senha === "string" &&
    senha.length >= 8 &&
    Buffer.byteLength(senha, "utf8") <= 72 &&
    /[A-Z]/.test(senha) &&
    /[a-z]/.test(senha) &&
    /[0-9]/.test(senha) &&
    /[^A-Za-z0-9]/.test(senha)
  );
}

module.exports = validarSenhaForte;