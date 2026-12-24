"use client";
import { ErrorNotice } from "@/components/error-notice";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <ErrorNotice title="Ocorreu um erro" text="Não foi possível carregar esta página. Tente novamente dentro de momentos." reset={reset}/>;
}
