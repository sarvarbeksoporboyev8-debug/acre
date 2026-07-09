import type { Metadata } from "next";
import LoginClient from "./login-client";

export const metadata: Metadata = {
  title: "Вход — ACRE",
  description: "Вход в систему ACRE AI Corruption Risk Engine",
};

export default function LoginPage() {
  return <LoginClient />;
}
