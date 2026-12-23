import LoginForm from "@/components/LoginForm";
import { SiteHeader } from "@/components/Site";
export default function Login() {
  return (
    <>
      <SiteHeader cta={false} />
      <main className="narrow"><h1 className="page-title">Вход для дистрибьютора</h1><LoginForm /></main>
    </>
  );
}
