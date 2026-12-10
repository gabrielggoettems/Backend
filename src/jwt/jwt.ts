import "dotenv/config";
import jwt from "jsonwebtoken";

const SENHA_JWT =
  (process.env.SENHA_JWT ??
    (process.env.NODE_ENV === "production" ? "easypc-dev-secret" : "easypc-dev-secret")) as string;

export function gerarToken(codigoUsuario: number, tipoUsuario?: string | null): string {
  return jwt.sign({ usuario: codigoUsuario, tipo: tipoUsuario ?? null }, SENHA_JWT, {
    expiresIn: "1h",
    algorithm: "HS256",
  });
}

export function usuarioEhAdmin(token: string): boolean {
  try {
    const dados = jwt.verify(token, SENHA_JWT, { algorithms: ["HS256"] });
    if (typeof dados === "string") return false;
    const tipo = dados.tipo ?? dados.role ?? dados.perfil ?? dados.userType;
    if (typeof tipo !== "string") return false;
    const tipoNormalizado = tipo.trim().toLowerCase();
    return ["admin", "administrator", "administrador", "role_admin"].includes(tipoNormalizado);
  } catch {
    return false;
  }
}

export function validarToken(token: string): number | null {
  try {
    const dados = jwt.verify(token, SENHA_JWT, { algorithms: ["HS256"] });

    if (
      typeof dados !== "string" &&
      typeof dados.usuario === "number" &&
      dados.usuario > 0
    ) {
      return dados.usuario;
    }

    return null;
  } catch {
    return null;
  }
}
