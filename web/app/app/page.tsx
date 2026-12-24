import { WebApp } from "@/editor/web/WebApp";

export default function Page() {
  return (
    <>
      <WebApp />
      <noscript>
        <p>Sontsa needs JavaScript to edit pictures.</p>
        <p lang="be">Sontsa патрэбны JavaScript, каб рэдагаваць малюнкі.</p>
        <p lang="ru">Sontsa нужен JavaScript, чтобы редактировать картинки.</p>
      </noscript>
    </>
  );
}
