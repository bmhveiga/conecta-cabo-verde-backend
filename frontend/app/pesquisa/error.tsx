"use client";
import { ErrorNotice } from "@/components/error-notice";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorNotice title="Pesquisa indisponível" text="Não foi possível concluir a pesquisa. Tente novamente dentro de momentos." reset={reset}/>;
}
