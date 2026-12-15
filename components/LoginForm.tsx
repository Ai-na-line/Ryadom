"use client";
import { useActionState } from "react";
import { login } from "@/lib/actions/admin";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="card" style={{ maxWidth: 360 }}>
      <label>Пароль дистрибьютора</label>
      <input type="password" name="password" required autoFocus />
      {state.error && <p className="error">{state.error}</p>}
      <p><button disabled={pending}>Войти</button></p>
    </form>
  );
}
