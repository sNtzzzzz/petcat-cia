import { Link } from "react-router-dom";
export const topics = [
  ["ajuda", "Dúvidas e atendimento"],
  ["termos", "Termos de uso"],
  ["privacidade", "Privacidade"],
  ["cookies", "Cookies e preferências"],
  ["trocas", "Trocas e devoluções"],
  ["entrega", "Entrega e retirada"],
] as const;
export function LegalLinks({ active }: { active?: string }) {
  return (
    <>
      {topics.map(([key, label]) => (
        <Link
          key={key}
          aria-current={active === key ? "page" : undefined}
          to={"/legal?tipo=" + key}
        >
          {label}
        </Link>
      ))}
    </>
  );
}
