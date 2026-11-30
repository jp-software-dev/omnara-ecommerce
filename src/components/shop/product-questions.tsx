import { Link } from "@/i18n/navigation";
import { AnswerQuestionForm, AskQuestionForm } from "./question-forms";

type Question = {
  id: string;
  question: string;
  answer: string | null;
  answered_at: string | null;
  created_at: string;
};

export function ProductQuestions({
  questions,
  productId,
  locale,
  signedIn,
  canAnswer,
}: {
  questions: Question[];
  productId: string;
  locale: string;
  signedIn: boolean;
  /** The product's seller, or an admin. */
  canAnswer: boolean;
}) {
  const en = locale === "en";
  const date = (value: string) => new Date(value).toLocaleDateString(en ? "en-US" : "es-MX");

  return (
    <section>
      <h2 className="text-2xl font-semibold tracking-tight">
        {en ? "Questions and answers" : "Preguntas y respuestas"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {en ? "Ask the seller before you buy." : "Pregúntale al vendedor antes de comprar."}
      </p>

      {questions.length === 0 ? (
        <p className="mt-4 rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
          {en ? "No questions yet. Be the first to ask." : "Todavía no hay preguntas. Sé el primero en preguntar."}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {questions.map((item) => (
            <li key={item.id} className="rounded-2xl border bg-card p-5 text-sm">
              <p className="font-semibold">{item.question}</p>
              {item.answer ? (
                <div className="mt-3 rounded-xl bg-background p-4">
                  <p className="text-xs font-medium text-brand-strong">
                    {en ? "Seller's answer" : "Respuesta del vendedor"}
                    {item.answered_at ? ` · ${date(item.answered_at)}` : ""}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{item.answer}</p>
                </div>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  {en ? "Waiting for the seller's answer." : "Esperando la respuesta del vendedor."}
                </p>
              )}
              {canAnswer ? (
                <div className="mt-3">
                  <AnswerQuestionForm questionId={item.id} initialAnswer={item.answer} locale={locale} />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {signedIn ? (
        <div className="mt-4">
          <AskQuestionForm productId={productId} locale={locale} />
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          <Link href="/login" className="font-medium text-brand-strong hover:underline">
            {en ? "Sign in" : "Inicia sesión"}
          </Link>{" "}
          {en ? "to ask the seller a question." : "para preguntarle algo al vendedor."}
        </p>
      )}
    </section>
  );
}