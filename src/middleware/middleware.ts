import { usuarioEhAdmin, validarToken } from "../jwt/jwt";
import { Request, Response, NextFunction } from "express";


export function middleware(
  req: Request,
  res: Response,
  proximaFuncao: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({ mensagem: "Não autorizado" });
  }

  const token = /^Bearer\s/i.test(authorization)
    ? authorization.slice(7)
    : authorization;

  if (validarToken(token)) {
    proximaFuncao();
  } else {
    console.log("Autorização inválida");
    return res.status(401).json({ mensagem: "Não autorizado" });
  }
}

export function middlewareAdmin(
  req: Request,
  res: Response,
  proximaFuncao: NextFunction,
) {
  const authorization = req.headers.authorization;
  const token = authorization && /^Bearer\s/i.test(authorization)
    ? authorization.slice(7)
    : authorization;

  if (!token || !validarToken(token)) {
    return res.status(401).json({ mensagem: "Não autorizado" });
  }
  if (!usuarioEhAdmin(token)) {
    return res.status(403).json({ mensagem: "Acesso permitido apenas para administradores." });
  }
  return proximaFuncao();
}
