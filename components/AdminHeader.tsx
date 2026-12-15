import Link from "next/link";
import { logout } from "@/lib/actions/admin";

export default function AdminHeader() {
  return (
    <header className="top"><div className="in">
      <Link href="/admin" className="logo">Рядом · дистрибьютор</Link>
      <nav>
        <Link href="/admin">Заказы</Link>
        <Link href="/admin/people">Агенты и газелисты</Link>
        <Link href="/admin/payouts">Выплаты</Link>
        <Link href="/admin/products">Товары</Link>
      </nav>
      <form action={logout} style={{ marginLeft: "auto" }}><button className="secondary small">Выйти</button></form>
    </div></header>
  );
}
