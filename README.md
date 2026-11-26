# Ria QA Engineer: Coding Challenge

Selenium (JavaScript) end-to-end tests for the Ria calculator and the registration flow on
`riamoneytransfer.com`, plus a Postman collection for the two API tests.

**Language / Idioma:** [English](#english) | [Español](#español)

---

## English

### Stack

| Tool | What it does in this project |
|---|---|
| **Node.js** | Runs the JavaScript code. `npm` installs the libraries and runs the tests (`npm test`). |
| **Selenium WebDriver** | Controls Chrome like a person: opens the page, clicks, types and reads values. |
| **Mocha** | The test runner: `describe` groups the tests, `it` is each test, `beforeEach` runs before every test, and it shows the result (passing / failing). |
| **Chai** | The assertion library: it checks that the result is the expected one with `expect`. If the check is false, the test fails. |
| **Page Object Model** | A way to organise the code: each page has a file in `pages/` with its selectors and actions. |
| **Postman** | Runs the API tests (GET and POST). Postman scripts also use Chai through `pm.expect`. |

**Chai example** (from `selenium/calculator.test.js`):

```js
expect(await calculator.getSelectedCurrency()).to.equal('HTG');   // the selected currency must be HTG
expect(received50000).to.be.at.least(received25000 * 2 - 0.01);   // the double (or more)
```

It reads almost like English: *"expect the value to equal HTG"*. If it is not true, Chai shows the expected
value and the real one, and Mocha marks the test as failing.

### Requirements

- Node.js 18+ and npm
- Google Chrome (Selenium downloads the matching driver automatically)
- [Postman](https://www.postman.com/downloads/) for the API tests

### How to run the Selenium tests

```bash
npm install
npm test
```

| Command | What it runs |
|---|---|
| `npm test` | All the tests |
| `npm run test:calc` | Calculator tests only |
| `npm run test:registro` | Registration tests only |

**Expected result: 4 passing, 1 failing.** The failing one is calculator test `1)`: it is written exactly as the
challenge asks and **fails on purpose**, because the page does not behave that way (Finding 1).

A new Chrome window opens for every test and closes at the end (see below why). After each test a screenshot is
saved in `screenshots/` (`OK-...png` if it passed, `FALLO-...png` if it failed).

### Why the browser is opened and closed for every test

The site is protected by a security service (Cloudflare) that sometimes shows a human-verification page,
*"Security verification in progress"*, instead of the calculator.

- **Problem:** at first, all the tests used the same browser. When that browser opened the site again (for the
  second test), the verification page appeared, the calculator never loaded and the tests could not continue.
- **Solution:** `support/setup.js` opens a **new Chrome before every test and closes it after**. Each test then
  opens the site only once, like a new visitor, and the calculator loads normally.
- **What it does NOT do:** it does not bypass or solve the verification. It only avoids repeating visits in the same
  browser.
- **Extra benefit:** each test starts clean (no cookies, no cache), so one test cannot affect another.

### How to run the Postman tests

1. Postman → **Import** → `postman/Ria_QA_Challenge.postman_collection.json`.
2. Open the collection → **Run collection**.

### Test cases

| File | Test | What it checks | Result |
|---|---|---|---|
| calculator | `1)` | "Amount" shows **"Please enter a valid amount"** when letters are typed | **Fails on purpose** (Finding 1) |
| calculator | `2)` | The "Send to" dropdown (called "They receive" on the page) lets the user select Haiti / HTG | Pass |
| calculator | `3)` | Sends 25000 CLP to Haiti (HTG): there is a converted amount, and when the amount is updated to 50000 the result is the double (or more) | Pass |
| registration | `1)` | "Get Started" (called "Start your transfer") lands on `secure.riamoneytransfer.com` with Register, phone/email and password | Pass |
| registration | `2)` | Clicking Register redirects to the country-selection page | Pass |
| Postman | GET | `/posts`: status 200, every `title` and `body` has content, no field contains "zombie" | Pass |
| Postman | POST | `/post`: status 200/201, `topping` is bacon, cheese and mushroom, and does not contain chicken | Pass |

Calculator test `3)` does not check a fixed amount, because the exchange rate changes every day. It checks that
sending the double gives the double.

---

### Findings for the developer

Before automating, I tested the site manually and found that the real behaviour differs in some points from the
challenge description. I document them here, because testing this and reporting it is exactly what the challenge
asks ("give feedback to a developer").

**1. (Bug) The "Amount" field never shows "Please enter a valid amount"**

- When you type letters, the field silently discards them: the character never becomes part of the value (tested
  with a real keyboard and by forcing the `value` through an `input` event).
- An error element exists (`#amount-error`) and is used for other messages, for example
  "Maximum is 10,000,000 CLP" or "Minimum is 1 CLP". It does not show the invalid-letter message, because the
  letters are filtered out **before** the validation runs.
- Calculator test `1)` is written as the challenge asks and fails on purpose: it is the reproducible evidence of
  this bug.

**2. The sending country and currency depend on the version of the site**

- "They receive" has a country selector, "You send" does not. The currency of "You send" depends on the version of
  the site you are on (for example `/en-ie/` is in EUR).
- There is a real, working version for Chile, `https://www.riamoneytransfer.com/en-cl/`, where "You send" is in
  CLP, with a maximum of 10,000,000 CLP. The tests use this URL (`BASE_URL` in `config/config.js`).

**3. (Note, not an error) Names on the page are different from the challenge**

- The **"Send to"** dropdown is called **"They receive"**. It works as expected (you can select a country); only
  the name is different.
- The **"Get Started"** button is now called **"Start your transfer"**. It is the same calculator button, renamed;
  in the `/en-cl/` version it links to `https://secure.riamoneytransfer.com/`. Registration test `1)` follows
  this path as it is today.
- *Suggestion:* use the same names in the acceptance criteria and in the page.

**4. (Bug) Sometimes the destination list shows only 5 countries, with no error**

- *Steps:* open the calculator, open "They receive" and look at the list, or type `Hai` in the search box.
- *Expected:* the full list of countries (182 when it works, including Haiti).
- *Actual (sometimes):* the list shows only **Colombia, Dominican Republic, India, Mexico and Philippines**, and
  searching "Hai" shows **"No results."**. No error message is shown. It happened in manual tests in Chrome (while
  another browser showed the full list) and in the automated tests, which always use a new browser without cache.
  After a while the full list came back.
- *Probable cause (reproduced):* the full list comes from the request
  `https://digital-webcst.riamoneytransfer.com/api/public/Countries?locale=en-cl`. If you block only that request
  (Chrome DevTools → Network → *Block request URL*), the page shows **exactly the same 5 countries**. So when this
  request fails, the page silently shows a fixed list of 5 countries.
- *Impact:* the customer cannot send money to most countries (including Haiti) and does not know why. Calculator
  tests `2)` and `3)` fail while it happens, and the error message shows which countries were listed.
- *Suggestion:* check the logs of the `Countries` request; on the page, retry the request or show an error instead
  of an incomplete list.

---

### Project structure

```
ria-qa-challenge/
├── config/config.js           # site URL and wait time
├── helpers/
│   ├── driver.js              # opens/closes Chrome, takes screenshots
│   └── format.js              # converts "3,149.98" to the number 3149.98
├── pages/                     # Page Objects: all the selectors are here
│   ├── BasePage.js            # shared helpers: wait, click, type, accept cookies
│   ├── CalculatorPage.js      # the calculator
│   └── LoginPage.js           # secure.riamoneytransfer.com and registration
├── support/setup.js           # before/after every test: open Chrome, screenshot, close Chrome
├── selenium/                  # the tests: only steps and checks
│   ├── calculator.test.js
│   └── registration.test.js
├── postman/Ria_QA_Challenge.postman_collection.json
├── evidence/                  # screenshots of the results
├── .mocharc.js                # Mocha configuration
└── package.json
```

### Design decisions

- **Page Object Model:** the tests only have steps and checks; the selectors are in `pages/`. If the site
  changes, the selector is fixed in one place.
- **A new browser for every test:** avoids the human-verification page and keeps the tests independent (see
  "Why the browser is opened and closed for every test").
- **Waits instead of fixed pauses:** for example, the test waits until "They receive" changes, instead of waiting a
  fixed number of seconds.
- **Screenshot after every test,** as evidence.

---

## Español

### Tecnologías

| Herramienta | Qué hace en este proyecto |
|---|---|
| **Node.js** | Ejecuta el código JavaScript. `npm` instala las librerías y corre las pruebas (`npm test`). |
| **Selenium WebDriver** | Controla Chrome como una persona: abre la página, hace clic, escribe y lee valores. |
| **Mocha** | El ejecutor de pruebas: `describe` agrupa las pruebas, `it` es cada prueba, `beforeEach` se ejecuta antes de cada una, y muestra el resultado (passing / failing). |
| **Chai** | La librería de validaciones (assertions): comprueba que el resultado sea el esperado con `expect`. Si la validación no se cumple, la prueba falla. |
| **Page Object Model** | Una forma de ordenar el código: cada página tiene un archivo en `pages/` con sus selectores y acciones. |
| **Postman** | Ejecuta las pruebas de API (GET y POST). Los scripts de Postman también usan Chai a través de `pm.expect`. |

**Ejemplo de Chai** (de `selenium/calculator.test.js`):

```js
expect(await calculator.getSelectedCurrency()).to.equal('HTG');   // la moneda elegida debe ser HTG
expect(received50000).to.be.at.least(received25000 * 2 - 0.01);   // el doble (o más)
```

Se lee casi como una frase en inglés: *"espero que el valor sea igual a HTG"*. Si no se cumple, Chai muestra el
valor esperado y el real, y Mocha marca la prueba como fallida.

### Requisitos

- Node.js 18+ y npm
- Google Chrome (Selenium descarga el driver automáticamente)
- [Postman](https://www.postman.com/downloads/) para las pruebas de API

### Cómo ejecutar las pruebas de Selenium

```bash
npm install
npm test
```

| Comando | Qué ejecuta |
|---|---|
| `npm test` | Todas las pruebas |
| `npm run test:calc` | Solo la calculadora |
| `npm run test:registro` | Solo el registro |

**Resultado esperado: 4 passing, 1 failing.** La que falla es la prueba `1)` de la calculadora: está escrita tal
como pide el challenge y **falla a propósito**, porque la página no se comporta así (Hallazgo 1).

Para cada prueba se abre un Chrome nuevo que se cierra al terminar (abajo se explica por qué). Después de cada
prueba se guarda una captura en `screenshots/` (`OK-...png` si pasó, `FALLO-...png` si falló).

### Por qué se abre y se cierra el navegador en cada prueba

El sitio está protegido por un servicio de seguridad (Cloudflare) que a veces muestra una página de verificación
de humano, *"Verificación de seguridad en curso"*, en lugar de la calculadora.

- **Problema:** al principio todas las pruebas usaban el mismo navegador. Cuando ese navegador volvía a abrir el
  sitio (en la segunda prueba), aparecía la página de verificación, la calculadora nunca cargaba y las pruebas no
  podían continuar.
- **Solución:** `support/setup.js` abre un **Chrome nuevo antes de cada prueba y lo cierra al terminar**. Así cada
  prueba abre el sitio una sola vez, como un visitante nuevo, y la calculadora carga normalmente.
- **Lo que NO hace:** no salta ni resuelve la verificación. Solo evita repetir visitas en el mismo navegador.
- **Beneficio extra:** cada prueba empieza limpia (sin cookies ni caché), así una prueba no afecta a otra.

### Cómo ejecutar las pruebas de Postman

1. Postman → **Import** → `postman/Ria_QA_Challenge.postman_collection.json`.
2. Abrir la colección → **Run collection**.

### Casos de prueba

| Archivo | Prueba | Qué valida | Resultado |
|---|---|---|---|
| calculator | `1)` | "Amount" muestra **"Please enter a valid amount"** al escribir letras | **Falla a propósito** (Hallazgo 1) |
| calculator | `2)` | El dropdown "Send to" (en la página "They receive") permite seleccionar Haiti / HTG | Pasa |
| calculator | `3)` | Envía 25000 CLP a Haiti (HTG): hay un monto convertido, y al cambiar el monto a 50000 el resultado es el doble (o más) | Pasa |
| registration | `1)` | "Get Started" (ahora "Start your transfer") lleva a `secure.riamoneytransfer.com` con Register, teléfono/email y contraseña | Pasa |
| registration | `2)` | Al hacer clic en Register redirige a la página de selección de país | Pasa |
| Postman | GET | `/posts`: status 200, todos los `title` y `body` tienen contenido, ningún campo contiene "zombie" | Pasa |
| Postman | POST | `/post`: status 200/201, `topping` es bacon, cheese y mushroom, y no contiene chicken | Pasa |

La prueba `3)` no valida un monto fijo porque la tasa de cambio cambia todos los días: valida que al enviar el
doble se reciba el doble.

---

### Hallazgos (para el desarrollador)

Antes de automatizar, probé el sitio manualmente y encontré que el comportamiento real difiere en varios puntos de
lo descrito en el enunciado. Los dejo documentados porque probar esto, y reportarlo, es justamente lo que pide el
challenge ("give feedback to a developer").

**1. (Bug) El campo "Amount" nunca muestra "Please enter a valid amount"**

- Al escribir letras, el input las descarta silenciosamente: el carácter nunca llega a formar parte del valor
  (probado tanto con teclado real como forzando el `value` vía evento `input`).
- Sí existe un elemento de error (`#amount-error`) usado para otros mensajes, por ejemplo
  "Maximum is 10,000,000 CLP" o "Minimum is 1 CLP", pero no se dispara con letras porque el filtrado ocurre
  **antes** de la validación.
- La prueba `1)` de `calculator.test.js` está escrita tal como pide el enunciado y falla a propósito: es la
  evidencia reproducible del bug.

**2. El país y la moneda de origen dependen de la versión del sitio**

- "They receive" tiene selector de país, "You send" no. La moneda de "You send" depende de la versión del sitio
  en la que estés (por ejemplo `/en-ie/` está en EUR).
- Sí existe una versión real y funcional para Chile, `https://www.riamoneytransfer.com/en-cl/`, donde "You send"
  está en CLP, con un máximo de 10.000.000 CLP. Las pruebas usan esa URL (`BASE_URL` en `config/config.js`).

**3. (Nota, no es un error) Los nombres en la página son distintos a los del enunciado**

- El dropdown **"Send to"** se llama **"They receive"**. Funciona como se espera (permite elegir un país); solo
  cambia el nombre.
- El botón **"Get Started"** hoy se llama **"Start your transfer"**. Es el mismo botón de la calculadora, solo que
  le cambiaron el nombre; en la versión `/en-cl/` lleva a `https://secure.riamoneytransfer.com/`. La prueba `1)`
  de `registration.test.js` sigue este camino tal cual.
- *Sugerencia:* usar los mismos nombres en los criterios de aceptación y en la página.

**4. (Bug) A veces la lista de destinos muestra solo 5 países, sin ningún error**

- *Pasos:* abrir la calculadora, abrir "They receive" y mirar la lista, o escribir `Hai` en el buscador.
- *Esperado:* la lista completa de países (182 cuando funciona, incluido Haiti).
- *Actual (a veces):* la lista muestra solo **Colombia, República Dominicana, India, México y Filipinas**, y al
  buscar "Hai" aparece **"No results."**. No se muestra ningún error. Pasó en pruebas manuales en Chrome (mientras
  otro navegador mostraba la lista completa) y en las pruebas automatizadas, que siempre usan un navegador nuevo y
  sin caché. Después de un rato la lista completa volvió.
- *Causa probable (reproducida):* la lista completa viene de la llamada
  `https://digital-webcst.riamoneytransfer.com/api/public/Countries?locale=en-cl`. Si se bloquea solo esa llamada
  (DevTools de Chrome → Network → *Block request URL*), la página muestra **exactamente los mismos 5 países**. Es
  decir, cuando esa llamada falla, la página muestra en silencio una lista fija de 5 países.
- *Impacto:* el cliente no puede enviar dinero a la mayoría de los países (incluido Haiti) y no sabe por qué. Las
  pruebas `2)` y `3)` de la calculadora fallan mientras ocurre, y el mensaje de error indica qué países se
  mostraron.
- *Sugerencia:* revisar los logs de la llamada `Countries`; en la página, reintentar la llamada o mostrar un error
  en lugar de una lista incompleta.

---

### Estructura del proyecto

```
ria-qa-challenge/
├── config/config.js           # URL del sitio y tiempo de espera
├── helpers/
│   ├── driver.js              # abre/cierra Chrome, toma capturas
│   └── format.js              # convierte "3,149.98" en el número 3149.98
├── pages/                     # Page Objects: aquí están todos los selectores
│   ├── BasePage.js            # funciones comunes: esperar, clic, escribir, aceptar cookies
│   ├── CalculatorPage.js      # la calculadora
│   └── LoginPage.js           # secure.riamoneytransfer.com y el registro
├── support/setup.js           # antes/después de cada prueba: abrir Chrome, captura, cerrar Chrome
├── selenium/                  # las pruebas: solo pasos y validaciones
│   ├── calculator.test.js
│   └── registration.test.js
├── postman/Ria_QA_Challenge.postman_collection.json
├── evidence/                  # capturas de los resultados
├── .mocharc.js                # configuración de Mocha
└── package.json
```

### Decisiones de diseño

- **Page Object Model:** las pruebas solo tienen pasos y validaciones; los selectores están en `pages/`. Si el
  sitio cambia, el selector se corrige en un solo lugar.
- **Un navegador nuevo para cada prueba:** evita la página de verificación de humano y mantiene las pruebas
  independientes (ver "Por qué se abre y se cierra el navegador en cada prueba").
- **Esperas en lugar de pausas fijas:** por ejemplo, la prueba espera a que "They receive" cambie, en lugar de
  esperar una cantidad fija de segundos.
- **Captura después de cada prueba,** como evidencia.
