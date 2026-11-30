# Interface web

Servida pela própria aplicação em `http://127.0.0.1:3000` (`express.static`). Usa somente a API do `server.js`, com Fetch; o PDF é enviado com `FormData`.

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Seções de pagadores, unidades e pagamentos |
| `style.css` | Aparência |
| `script.js` | Listagens, formulários, exclusões com confirmação e comprovantes |

Dados cadastrados são inseridos na página como texto (`textContent`), nunca como HTML. A ordem dos pagamentos é a recebida do banco.
