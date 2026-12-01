/**
 * Agenda ao vivo do telão e da testeira (Fluxo W7M).
 *
 * Lê o Google Agenda "COMPETITIVO FLUXO W7M" na hora em que a tela pede e devolve os jogos
 * no mesmo formato do agenda.json, sempre a lista inteira: jogo novo aparece, jogo editado
 * muda no lugar (não fica a versão antiga) e jogo apagado some, em até 3 minutos.
 *
 * Como instalar (5 minutos, com a conta Google que enxerga o calendário):
 * 1. Abra script.google.com > Novo projeto. Apague o que estiver lá e cole este arquivo inteiro.
 * 2. Em CALENDARIO_ID, cole o ID da agenda: Google Agenda > passe o mouse no calendário >
 *    três pontinhos > Configurações e compartilhamento > "Integrar agenda" > ID da agenda.
 * 3. Salve (ícone de disquete). Clique em Implantar > Nova implantação > engrenagem > App da Web.
 *    Executar como: Eu. Quem pode acessar: Qualquer pessoa. Implantar e autorize o acesso.
 * 4. Copie o "URL do app da Web" (termina em /exec) e cole em "agenda_url" no v2/config.js.
 *
 * O link só devolve título, horário e link de live dos jogos dos próximos 60 dias.
 * Se mudar este código depois, use Implantar > Gerenciar implantações > editar > Nova versão
 * (assim o link continua o mesmo).
 */
const CALENDARIO_ID = "COLE_AQUI_O_ID_DA_AGENDA";

function doGet() {
  const cal = CalendarApp.getCalendarById(CALENDARIO_ID);
  if (!cal) return json_({ erro: "Calendário não encontrado. Confira o CALENDARIO_ID e se esta conta tem acesso." });

  const agora = new Date();
  const de = new Date(agora.getTime() - 24 * 3600e3);
  const ate = new Date(agora.getTime() + 60 * 24 * 3600e3);
  const link = /https?:\/\/[^\s<>"']+/;

  const eventos = cal.getEvents(de, ate)
    .filter(ev => !ev.isAllDayEvent())
    .map(ev => {
      const texto = (ev.getDescription() || "") + " " + (ev.getLocation() || "");
      const m = texto.match(link);
      return {
        id: ev.getId() + "-" + ev.getStartTime().toISOString(),
        title: (ev.getTitle() || "").trim(),
        start: iso_(ev.getStartTime()),
        end: iso_(ev.getEndTime()),
        live: m ? m[0].replace(/[.,)]+$/, "") : ""
      };
    })
    .sort((a, b) => (a.start < b.start ? -1 : 1))
    .slice(0, 40);

  return json_({ source: cal.getName(), updated: iso_(agora), events: eventos });
}

function iso_(d) {
  return Utilities.formatDate(d, "America/Sao_Paulo", "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
