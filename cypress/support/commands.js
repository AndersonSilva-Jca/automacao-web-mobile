// const { cy } = require("@faker-js/faker");
import loc from "./locators";
import LoginPage from "../pages/LoginPage";
// import cypress from "cypress";

Cypress.Commands.add("selecionarDataIda", (range = 8) => {
  cy.get('td[data-handler="selectDay"] a').then(($days) => {
    // Se houver menos de 2 dias disponíveis no mês atual
    if ($days.length < 4) {
      // Avança para o próximo mês
      cy.get("[data-handler='next']").click({ force: true });

      // Busca os dias do novo mês e seleciona aleatoriamente
      cy.get('td[data-handler="selectDay"] a').then(($newDays) => {
        const proximosDias = $newDays.slice(1, range);
        const randomIndex = Math.floor(Math.random() * proximosDias.length);
        cy.wrap(proximosDias[randomIndex]).click({ force: true });
      });
    } else {
      // Mantém o comportamento padrão no mês atual
      const proximosDias = $days.slice(3, range);
      const randomIndex = Math.floor(Math.random() * proximosDias.length);
      cy.wrap(proximosDias[randomIndex]).click({ force: true });
    }
  });
});

Cypress.Commands.add("SelecionarDataParaCupom", (range = 15) => {
  cy.get('td[data-handler="selectDay"] a').then(($days) => {
    // Se houver menos de 2 dias disponíveis no mês atual
    if ($days.length < 11) {
      // Avança para o próximo mês
      cy.get("[data-handler='next']").click({ force: true });

      // Busca os dias do novo mês e seleciona aleatoriamente
      cy.get('td[data-handler="selectDay"] a').then(($newDays) => {
        const proximosDias = $newDays.slice(6, range);
        const randomIndex = Math.floor(Math.random() * proximosDias.length);
        cy.wrap(proximosDias[randomIndex]).click({ force: true });
      });
    } else {
      // Mantém o comportamento padrão no mês atual
      const proximosDias = $days.slice(6, range);
      const randomIndex = Math.floor(Math.random() * proximosDias.length);
      cy.wrap(proximosDias[randomIndex]).click({ force: true });
    }
  });
});

Cypress.Commands.add("selecionarDataWemobi", (range = 5) => {
  cy.get('td[data-handler="selectDay"] a').then(($days) => {
    // Se houver menos de 2 dias disponíveis no mês atual
    if ($days.length < 4) {
      // Avança para o próximo mês
      cy.get("[data-handler='next']").click({ force: true });

      // Busca os dias do novo mês e seleciona aleatoriamente
      cy.get('td[data-handler="selectDay"] a').then(($newDays) => {
        const proximosDias = $newDays.slice(2, range);
        const randomIndex = Math.floor(Math.random() * proximosDias.length);
        cy.wrap(proximosDias[randomIndex]).click({ force: true });
      });
    } else {
      // Mantém o comportamento padrão no mês atual
      const proximosDias = $days.slice(4, range);
      const randomIndex = Math.floor(Math.random() * proximosDias.length);
      cy.wrap(proximosDias[randomIndex]).click({ force: true });
    }
  });
});

// Cypress.Commands.add("selecionarDataIda", (range = 3) => {
//   cy.get('td[data-handler="selectDay"] a').then(($days) => {
//     const proximosDias = $days.slice(0, range);
//     const randomIndex = Math.floor(Math.random() * proximosDias.length);
//     cy.wrap(proximosDias[randomIndex]).click({ force: true });
//   });
// });

Cypress.Commands.add("selecionarDataIdaTotem", (range = 5) => {
  cy.get(".whitespace-nowrap").click();
  cy.get(".react-calendar__navigation__label__labelText").should("be.visible");
  cy.get(".react-calendar__month-view__days").then(($days) => {
    const proximosDias = $days.slice(0, range);
    const randomIndex = Math.floor(Math.random() * proximosDias.length);
    cy.wrap(proximosDias[randomIndex]).click({ force: true });
  });
});

Cypress.Commands.add("SelecionarAssentoTotem", (range = 3) => {
  cy.get(":nth-child(3) > :nth-child(1) > .bg-\[url\('\/assets\/bus\/assento-disponivel\.svg'\)\] > span").then(($ofertas) => {
    const passagensAleatorias = $ofertas.slice(0, range);
    const randomIndex = Math.floor(Math.random() * passagensAleatorias.length);
    cy.wrap(passagensAleatorias[randomIndex]).click({ force: true });
  });
});

Cypress.Commands.add("selecionarDataVolta", (range = 6) => {
  cy.get('td[data-handler="selectDay"] a').then(($days) => {
    const proximosDias = $days.slice(0, range);
    const randomIndex = Math.floor(Math.random() * proximosDias.length);
    cy.wrap(proximosDias[randomIndex]).click({ force: true });
  });
});

Cypress.Commands.add("selecionarCidadeAleatoria", (campo) => {
  const selector = campo === "origem" ? "#input-departure" : "#input-destination";

  cy.get(selector).click({ force: true });

  cy.get(".ui-autocomplete .ui-menu-item .location-title")
    .filter(':not(:contains("Usar minha localização"))') // Ignora o item de GPS
    .then(($options) => {
      const randomIndex = Math.floor(Math.random() * $options.length);
      const cidadeEscolhida = $options[randomIndex].innerText;

      cy.log(`Sorteado para ${campo}: ${cidadeEscolhida}`);

      cy.wrap($options[randomIndex]).click();
    });
});

Cypress.Commands.add("selecionarAssentoAleatorioWemobi", () => {
  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occuped))', { timeout: 90000 })
    .should("be.visible")
    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();
      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });
  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });
  cy.get("#btn-proceed").should("be.visible").log("Assento selecionado");
  cy.wait(3000);
  cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled").click();
});

Cypress.Commands.add("selecionarAssentoAleatorioODP", () => {
  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occuped))', { timeout: 90000 })
    .should("be.visible")
    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();
      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });
  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });
  cy.get(".row > .btn-footer").should("be.visible").log("Assento selecionado");
  cy.get(".row > .btn-footer", { timeout: 90000 }).should("be.visible").and("not.be.disabled").click();
});

Cypress.Commands.add("selecionarAssentoTotem", (limiteMaximo) => {
  // @param {number} limiteMaximo

  const seletorAssentoDinamico = 'div[data-select="false"][class*="assento-disponivel"].opacity-100';
  cy.log("Buscando assentos disponíveis (não ocupados e clicáveis)...");

  cy.get(seletorAssentoDinamico)
    // .not(elementoIgnorado)
    .should("be.visible")
    .then(($assentos) => {
      const assentosFiltrados = limiteMaximo ? $assentos.slice(0, limiteMaximo) : $assentos;
      cy.wait(500);
      const totalDisponivel = assentosFiltrados.length;
      expect(totalDisponivel, "Nenhum assento disponível/clicável foi encontrado na tela").to.be.greaterThan(0);

      cy.wait(500);
      // Gera um índice randômico entre 0 e (total - 1)
      const indiceSorteado = Math.floor(Math.random() * totalDisponivel);

      // Log para visualização no painel lateral do Cypress
      cy.log(`🎲 Assento clicável sorteado: ${indiceSorteado + 1} de ${totalDisponivel} livres no mapa.`);

      // Clica no assento sorteado
      cy.wrap(assentosFiltrados).eq(indiceSorteado).click({ force: true });
      cy.wait(500);
    });
});

Cypress.Commands.add("validarPrecoSaidaResumo1001", () => {
  const precoEntradaCartao = Cypress.env("precoEntradaCartao");

  if (precoEntradaCartao === undefined) {
    throw new Error("❌ ERRO: O preço de entrada do Cartão não foi capturado corretamente nas etapas anteriores!");
  }

  // Aguarda a tela de pagamento carregar e usa exatamente o mesmo caminho do seu seletor para capturar na saída
  // cy.get('[style="background: #FFFFFF;; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix', { timeout: 30000 })
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix')
    .should("be.visible")
    .first()
    .within(() => {
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intCardSaida) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decCardSaida) => {
              const precoSaidaCartao = parseFloat(`${intCardSaida.trim()}${decCardSaida.trim()}`.replace(",", "."));

              // Logs no Terminal e Painel
              console.log(`[TERMINAL] 🏁 SAÍDA CARTÃO: R$ ${precoSaidaCartao} | ENTRADA CARTÃO: R$ ${precoEntradaCartao}`);
              cy.log(`🏁 [SAÍDA CARTÃO] R$ ${precoSaidaCartao} | [ENTRADA CARTÃO] R$ ${precoEntradaCartao}`);

              // Validação exata
              expect(precoSaidaCartao, `Validar Divergência no preço Cartão! Entrada: ${precoEntradaCartao} vs Saída: ${precoSaidaCartao}`).to.eq(precoEntradaCartao);

              cy.log(`✅ Preço do Cartão conferido e idêntico com sucesso!`);
            });
        });
    });
});

Cypress.Commands.add("validarPrecoSaidaResumoCometa", () => {
  const precoEntradaCartao = Cypress.env("precoEntradaCartao");

  if (precoEntradaCartao === undefined) {
    throw new Error("❌ ERRO: O preço de entrada do Cartão não foi capturado corretamente nas etapas anteriores!");
  }

  // Aguarda a tela de pagamento carregar e usa exatamente o mesmo caminho do seu seletor para capturar na saída
  cy.get('[style="background: #FFFFFF;; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix', { timeout: 30000 })
    .should("be.visible")
    .first()
    .within(() => {
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intCardSaida) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decCardSaida) => {
              const precoSaidaCartao = parseFloat(`${intCardSaida.trim()}${decCardSaida.trim()}`.replace(",", "."));

              // Logs no Terminal e Painel
              console.log(`[TERMINAL] 🏁 SAÍDA CARTÃO: R$ ${precoSaidaCartao} | ENTRADA CARTÃO: R$ ${precoEntradaCartao}`);
              cy.log(`🏁 [SAÍDA CARTÃO] R$ ${precoSaidaCartao} | [ENTRADA CARTÃO] R$ ${precoEntradaCartao}`);

              // Validação exata
              expect(precoSaidaCartao, `Validar Divergência no preço Cartão! Entrada: ${precoEntradaCartao} vs Saída: ${precoSaidaCartao}`).to.eq(precoEntradaCartao);

              cy.log(`✅ Preço do Cartão conferido e idêntico com sucesso!`);
            });
        });
    });
});

Cypress.Commands.add("validarPrecoSaidaResumoExpressoDoSul", () => {
  const precoEntradaCartao = Cypress.env("precoEntradaCartao");

  if (precoEntradaCartao === undefined) {
    throw new Error("❌ ERRO: O preço de entrada do Cartão não foi capturado corretamente nas etapas anteriores!");
  }

  // Aguarda a tela de pagamento carregar e usa exatamente o mesmo caminho do seu seletor para capturar na saída
  cy.get('[style="background: #FFFFFF;; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix', { timeout: 30000 })
    .should("be.visible")
    .first()
    .within(() => {
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intCardSaida) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decCardSaida) => {
              const precoSaidaCartao = parseFloat(`${intCardSaida.trim()}${decCardSaida.trim()}`.replace(",", "."));

              // Logs no Terminal e Painel
              console.log(`[TERMINAL] 🏁 SAÍDA CARTÃO: R$ ${precoSaidaCartao} | ENTRADA CARTÃO: R$ ${precoEntradaCartao}`);
              cy.log(`🏁 [SAÍDA CARTÃO] R$ ${precoSaidaCartao} | [ENTRADA CARTÃO] R$ ${precoEntradaCartao}`);

              // Validação exata
              expect(precoSaidaCartao, `Validar Divergência no preço Cartão! Entrada: ${precoEntradaCartao} vs Saída: ${precoSaidaCartao}`).to.eq(precoEntradaCartao);

              cy.log(`✅ Preço do Cartão conferido e idêntico com sucesso!`);
            });
        });
    });
});

Cypress.Commands.add("validarPrecoSaidaResumoRR", () => {
  const precoEntradaCartao = Cypress.env("precoEntradaCartao");

  if (precoEntradaCartao === undefined) {
    throw new Error("❌ ERRO: O preço de entrada do Cartão não foi capturado corretamente nas etapas anteriores!");
  }

  // Aguarda a tela de pagamento carregar e usa exatamente o mesmo caminho do seu seletor para capturar na saída
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix')
    .should("be.visible")
    .first()
    .within(() => {
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intCardSaida) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decCardSaida) => {
              const precoSaidaCartao = parseFloat(`${intCardSaida.trim()}${decCardSaida.trim()}`.replace(",", "."));

              // Logs no Terminal e Painel
              console.log(`[TERMINAL] 🏁 SAÍDA CARTÃO: R$ ${precoSaidaCartao} | ENTRADA CARTÃO: R$ ${precoEntradaCartao}`);
              cy.log(`🏁 [SAÍDA CARTÃO] R$ ${precoSaidaCartao} | [ENTRADA CARTÃO] R$ ${precoEntradaCartao}`);

              // Validação exata
              expect(precoSaidaCartao, `Validar Divergência no preço Cartão! Entrada: ${precoEntradaCartao} vs Saída: ${precoSaidaCartao}`).to.eq(precoEntradaCartao);

              cy.log(`✅ Preço do Cartão conferido e idêntico com sucesso!`);
            });
        });
    });
});

Cypress.Commands.add("validarPrecoSaidaResumoCatarinense", () => {
  const precoEntradaCartao = Cypress.env("precoEntradaCartao");

  if (precoEntradaCartao === undefined) {
    throw new Error("❌ ERRO: O preço de entrada do Cartão não foi capturado corretamente nas etapas anteriores!");
  }

  // Aguarda a tela de pagamento carregar e usa exatamente o mesmo caminho do seu seletor para capturar na saída
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix')
    .should("be.visible")
    .first()
    .within(() => {
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intCardSaida) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decCardSaida) => {
              const precoSaidaCartao = parseFloat(`${intCardSaida.trim()}${decCardSaida.trim()}`.replace(",", "."));

              // Logs no Terminal e Painel
              console.log(`[TERMINAL] 🏁 SAÍDA CARTÃO: R$ ${precoSaidaCartao} | ENTRADA CARTÃO: R$ ${precoEntradaCartao}`);
              cy.log(`🏁 [SAÍDA CARTÃO] R$ ${precoSaidaCartao} | [ENTRADA CARTÃO] R$ ${precoEntradaCartao}`);

              // Validação exata
              expect(precoSaidaCartao, `Validar Divergência no preço Cartão! Entrada: ${precoEntradaCartao} vs Saída: ${precoSaidaCartao}`).to.eq(precoEntradaCartao);

              cy.log(`✅ Preço do Cartão conferido e idêntico com sucesso!`);
            });
        });
    });
});

Cypress.Commands.add("selecionarAssentoAleatorioCometa", () => {
  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
    .should("be.visible")
    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();
      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });

  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });

  cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

  // Clica para expandir os detalhes se necessário
  cy.get('[style="background: #FFFFFF;; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division > .passenger-division__toggle').should("be.visible").click({ force: true });

  // 💰 CAPTURA DO PREÇO NO PIX E NO CARTÃO NA TELA DE ASSENTOS (Resumo lateral)
  // Usamos os seletores específicos baseados na estrutura do PIX e Cartão da sua sidebar
  cy.get('.passenger-card__price-pix, [data-bind="pricePix"], .cart-passenger-list')
    .first()
    .within(() => {
      // Captura valor Pix
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intPix) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decPix) => {
              const precoPix = parseFloat(`${intPix.trim()}${decPix.trim()}`.replace(",", "."));
              Cypress.env("precoEntradaPix", precoPix);
              console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA PIX: R$ ${precoPix}`);
              cy.log(`🎯 [PREÇO ENTRADA PIX] R$ ${precoPix}`);
            });
        });

      // Captura valor Cartão (geralmente logo abaixo do Pix)
      cy.get(".cart-price-int")
        .eq(1)
        .invoke("text")
        .then((intCard) => {
          cy.get(".cart-price-dec")
            .eq(1)
            .invoke("text")
            .then((decCard) => {
              const precoCard = parseFloat(`${intCard.trim()}${decCard.trim()}`.replace(",", "."));
              Cypress.env("precoEntradaCartao", precoCard);
              console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA CARTÃO: R$ ${precoCard}`);
              cy.log(`🎯 [PREÇO ENTRADA CARTÃO] R$ ${precoCard}`);
            });
        });
    });

  // Clica para avançar
  cy.get("#btn-proceed").click({ force: true });
});

Cypress.Commands.add("selecionarAssentoAleatorioCatarinense", () => {
  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
    .should("be.visible")
    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();
      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });

  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });

  cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

  // Clica para expandir os detalhes se necessário
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division > .passenger-division__toggle').should("be.visible").click({ force: true });

  // 💰 CAPTURA DO PREÇO NO PIX E NO CARTÃO NA TELA DE ASSENTOS (Resumo lateral)
  // Usamos os seletores específicos baseados na estrutura do PIX e Cartão da sua sidebar
  cy.get(".passenger-card__price-pix, .cart-passenger-list")
    .first()
    .within(() => {
      // Captura valor Cartão (geralmente logo abaixo do Pix)
      cy.get(".cart-price-int")
        .eq(1)
        .invoke("text")
        .then((intCard) => {
          cy.get(".cart-price-dec")
            .eq(1)
            .invoke("text")
            .then((decCard) => {
              const precoCard = parseFloat(`${intCard.trim()}${decCard.trim()}`.replace(",", "."));
              Cypress.env("precoEntradaCartao", precoCard);
              console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA CARTÃO: R$ ${precoCard}`);
              cy.log(`🎯 [PREÇO ENTRADA CARTÃO] R$ ${precoCard}`);
            });
        });
    });

  // Clica para avançar
  cy.get("#btn-proceed").click({ force: true });
});

Cypress.Commands.add("selecionarAssentoAleatorioRR", () => {
  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
    .should("be.visible")
    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();
      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });

  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });

  cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

  // Clica para expandir os detalhes se necessário
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division > .passenger-division__toggle').should("be.visible").click({ force: true });

  // 💰 CAPTURA DO PREÇO NO PIX E NO CARTÃO NA TELA DE ASSENTOS (Resumo lateral)
  // Usamos os seletores específicos baseados na estrutura do PIX e Cartão da sua sidebar
  cy.get(".passenger-card__price-pix, .cart-passenger-list")
    .first()
    .within(() => {
      // Captura valor Cartão (geralmente logo abaixo do Pix)
      cy.get(".cart-price-int")
        .eq(1)
        .invoke("text")
        .then((intCard) => {
          cy.get(".cart-price-dec")
            .eq(1)
            .invoke("text")
            .then((decCard) => {
              const precoCard = parseFloat(`${intCard.trim()}${decCard.trim()}`.replace(",", "."));
              Cypress.env("precoEntradaCartao", precoCard);
              console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA CARTÃO: R$ ${precoCard}`);
              cy.log(`🎯 [PREÇO ENTRADA CARTÃO] R$ ${precoCard}`);
            });
        });
    });

  // Clica para avançar
  cy.get("#btn-proceed").click({ force: true });
});

Cypress.Commands.add("selecionarAssentoAleatorio1001", () => {
  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
    .should("be.visible")
    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();
      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });

  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });

  cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

  // Clica para expandir os detalhes se necessário
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division > .passenger-division__toggle').click();

  // 💳 CAPTURA DO PREÇO EXATO DO CARTÃO NA TELA DE ASSENTOS USANDO SEU SELETOR
  cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card')
    .first()
    .within(() => {
      cy.get(".cart-price-int")
        .first()
        .invoke("text")
        .then((intCard) => {
          cy.get(".cart-price-dec")
            .first()
            .invoke("text")
            .then((decCard) => {
              const precoCard = parseFloat(`${intCard.trim()}${decCard.trim()}`.replace(",", "."));
              Cypress.env("precoEntradaCartao", precoCard);
              console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA CARTÃO: R$ ${precoCard}`);
              cy.log(`🎯 [PREÇO ENTRADA CARTÃO] R$ ${precoCard}`);
            });
        });
    });

  // Clica para avançar
  cy.get("#btn-proceed").click({ force: true });
});
// Cypress.Commands.add("selecionarAssentoAleatorio1001", () => {
//   cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
//     .should("be.visible")
//     .then(($seats) => {
//       const ids = $seats.map((i, el) => el.id).get();
//       const randomId = ids[Math.floor(Math.random() * ids.length)];

//       cy.wrap(randomId).as("idSorteado");
//     });

//   cy.get("@idSorteado").then((id) => {
//     cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
//   });

//   cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

//   // Clica para expandir os detalhes se necessário
//   cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division > .passenger-division__toggle').click();

//   // 💳 CAPTURA APENAS DO PREÇO DO CARTÃO NA TELA DE ASSENTOS (Resumo lateral)
//   cy.get('.cart-passenger-list, [data-bind*="price"]')
//     .first()
//     .within(() => {
//       // Captura valor Cartão
//       cy.get(".cart-price-int")
//         .last() // Utiliza .last() ou o índice correto se houver apenas o valor do cartão na listagem
//         .invoke("text")
//         .then((intCard) => {
//           cy.get(".cart-price-dec")
//             .last()
//             .invoke("text")
//             .then((decCard) => {
//               const precoCard = parseFloat(`${intCard.trim()}${decCard.trim()}`.replace(",", "."));
//               Cypress.env("precoEntradaCartao", precoCard);
//               console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA CARTÃO: R$ ${precoCard}`);
//               cy.log(`🎯 [PREÇO ENTRADA CARTÃO] R$ ${precoCard}`);
//             });
//         });
//     });

//   // Clica para avançar
//   cy.get("#btn-proceed").click({ force: true });
// });

// Cypress.Commands.add("validarPrecoSaidaResumo", () => {
//   const precoEntradaCartao = Cypress.env("precoEntradaCartao");

//   if (precoEntradaCartao === undefined) {
//     throw new Error("❌ ERRO: O preço de entrada do Cartão não foi capturado corretamente nas etapas anteriores!");
//   }

//   // Captura o valor de saída do Cartão na tela final de resumo/pagamento
//   cy.get(".cart-price-int")
//     .last()
//     .invoke("text")
//     .then((intCardSaida) => {
//       cy.get(".cart-price-dec")
//         .last()
//         .invoke("text")
//         .then((decCardSaida) => {
//           const precoSaidaCartao = parseFloat(`${intCardSaida.trim()}${decCardSaida.trim()}`.replace(",", "."));

//           // Logs no Terminal e Painel
//           console.log(`[TERMINAL] 🏁 SAÍDA CARTÃO: R$ ${precoSaidaCartao} | ENTRADA CARTÃO: R$ ${precoEntradaCartao}`);
//           cy.log(`🏁 [SAÍDA CARTÃO] R$ ${precoSaidaCartao} | [ENTRADA CARTÃO] R$ ${precoEntradaCartao}`);

//           // Validação focada exclusivamente no Cartão
//           expect(precoSaidaCartao, `Validar Divergência no preço Cartão! Entrada: ${precoEntradaCartao} vs Saída: ${precoSaidaCartao}`).to.eq(precoEntradaCartao);

//           cy.log(`✅ Preço do Cartão conferido e idêntico com sucesso!`);
//         });
//     });
// });

// Cypress.Commands.add("selecionarAssentoAleatorio1001", () => {
//   cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
//     .should("be.visible")
//     .then(($seats) => {
//       const ids = $seats.map((i, el) => el.id).get();
//       const randomId = ids[Math.floor(Math.random() * ids.length)];

//       cy.wrap(randomId).as("idSorteado");
//     });

//   cy.get("@idSorteado").then((id) => {
//     cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
//   });

//   cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

//   // Clica para expandir os detalhes se necessário
//   cy.get('[style="; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division > .passenger-division__toggle').click();

//   // 💰 CAPTURA DO PREÇO NO PIX E NO CARTÃO NA TELA DE ASSENTOS (Resumo lateral)
//   // Usamos os seletores específicos baseados na estrutura do PIX e Cartão da sua sidebar
//   cy.get('.passenger-card__price-pix, [data-bind="pricePix"], .cart-passenger-list')
//     .first()
//     .within(() => {
//       // Captura valor Pix
//       cy.get(".cart-price-int")
//         .first()
//         .invoke("text")
//         .then((intPix) => {
//           cy.get(".cart-price-dec")
//             .first()
//             .invoke("text")
//             .then((decPix) => {
//               const precoPix = parseFloat(`${intPix.trim()}${decPix.trim()}`.replace(",", "."));
//               Cypress.env("precoEntradaPix", precoPix);
//               console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA PIX: R$ ${precoPix}`);
//               cy.log(`🎯 [PREÇO ENTRADA PIX] R$ ${precoPix}`);
//             });
//         });

//       // Captura valor Cartão (geralmente logo abaixo do Pix)
//       cy.get(".cart-price-int")
//         .eq(1)
//         .invoke("text")
//         .then((intCard) => {
//           cy.get(".cart-price-dec")
//             .eq(1)
//             .invoke("text")
//             .then((decCard) => {
//               const precoCard = parseFloat(`${intCard.trim()}${decCard.trim()}`.replace(",", "."));
//               Cypress.env("precoEntradaCartao", precoCard);
//               console.log(`[TERMINAL CYPRESS] 🎯 PREÇO ENTRADA CARTÃO: R$ ${precoCard}`);
//               cy.log(`🎯 [PREÇO ENTRADA CARTÃO] R$ ${precoCard}`);
//             });
//         });
//     });

//   // Clica para avançar
//   cy.get("#btn-proceed").click({ force: true });
// });

Cypress.Commands.add("selecionarAssentoAleatorio", () => {
  cy.wait(5000); // Aguarda 5 segundos para garantir que o mapa de assentos esteja carregado

  cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })

    .should("be.visible")

    .then(($seats) => {
      const ids = $seats.map((i, el) => el.id).get();

      const randomId = ids[Math.floor(Math.random() * ids.length)];

      cy.wrap(randomId).as("idSorteado");
    });

  cy.get("@idSorteado").then((id) => {
    cy.get(`#${id}`).scrollIntoView().should("be.visible").click({ force: true });
  });

  cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");

  // cy.get('[style="background: #FFFFFF;; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .passenger-division').click();

  // cy.get('[style="background: #FFFFFF;; box-shadow: undefined;-webkit-box-shadow: undefined;-moz-box-shadow: undefined;; border-radius: undefinedpx;"] > .origin-destination > .show-more-details-container > .trip-details-container > .trip-details-show-passenger > .cart-passenger-list > ul > .passenger-card > .passenger-card__row > .passenger-card__price > .passenger-card__price-pix').should("be.visible");
});

// Cypress.Commands.add("selecionarAssentoAleatorio", () => {
//   // 1. Intercepta a chamada da API de transação de assento para monitorar o status
//   cy.intercept("POST", "**/transactseat").as("transactseat");

//   cy.wait(5000); // Aguarda o mapa carregar completamente

//   const tentarSelecionarIndex = (indiceTentativa = 0) => {
//     // Busca todos os assentos disponíveis (que não estão ocupados)
//     cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))').then(($seats) => {
//       if ($seats.length === 0) {
//         throw new Error("❌ Nenhum assento livre encontrado no mapa!");
//       }

//       // Sorteia um índice aleatório entre os assentos disponíveis na tela
//       const randomIndex = Math.floor(Math.random() * $seats.length);
//       const $assentoEscolhido = $seats.eq(randomIndex);
//       const idAssento = $assentoEscolhido.attr("id");

//       cy.log(`🎯 Tentativa ${indiceTentativa + 1}: Tentando o assento #${idAssento}`);

//       // Rola até o assento e clica forçadamente para evitar bloqueios de UI
//       cy.wrap($assentoEscolhido)
//         .scrollIntoView({ offset: { top: -150 } })
//         .should("be.visible")
//         .click({ force: true });

//       // 2. Aguarda a resposta da API de transação
//       cy.wait("@transactseat", { timeout: 15000 }).then((interception) => {
//         const statusCode = interception.response.statusCode;
//         const responseBody = interception.response.body;

//         if (statusCode !== 200) {
//           cy.log(`⚠️ Assento #${idAssento} ocupado/indisponível (API StatusCode: ${statusCode}). Tentando outro...`);

//           // Loga os detalhes no relatório do Mochawesome
//           Cypress.log({
//             name: "API TransactSeat Error",
//             message: JSON.stringify(responseBody),
//           });

//           // Trata o modal de aviso caso ele apareça na tela
//           cy.get("body").then(($body) => {
//             // Procura pelo botão de fechar do modal amarelo de indisponibilidade
//             const $btnFechar = $body.find('button:contains("Fechar")');
//             if ($btnFechar.length > 0) {
//               cy.wrap($btnFechar).first().click({ force: true });
//               cy.wait(1000);
//             }
//           });

//           // Evita loop infinito caso passe de 10 tentativas seguidas
//           if (indiceTentativa < 10) {
//             return tentarSelecionarIndex(indiceTentativa + 1);
//           } else {
//             throw new Error("❌ Limite de tentativas excedido: Muitos assentos retornaram indisponíveis na API.");
//           }
//         } else {
//           cy.log(`✅ Assento #${idAssento} selecionado e reservado com sucesso!`);
//         }
//       });
//     });
//   };

//   // Inicia o processo de seleção com tratamento de erro
//   tentarSelecionarIndex();

//   // 3. Garante que o botão de prosseguir está ativo para avançar a compra
//   cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");
// });

// Cypress.Commands.add("selecionarAssentoAleatorio", () => {
//   // 1. Intercepta a chamada da API de transação de assento para capturar o erro/response
//   cy.intercept('POST', '**/seat/v1/transactSeat').as('transactSeat');

//   cy.wait(5000); // Aguarda 5 segundos para garantir que o mapa de assentos esteja carregado

//   const tentarSelecionarAssento = () => {
//     cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
//       .should("be.visible")
//       .then(($seats) => {
//         const ids = $seats.map((i, el) => el.id).get();
//         const randomId = ids[Math.floor(Math.random() * ids.length)];

//         cy.log(`🎯 Tentando selecionar o assento: #${randomId}`);
//         cy.get(`#${randomId}`).scrollIntoView().should("be.visible").click({ force: true });
//       });

//     // 2. Aguarda a resposta da API de transação
//     cy.wait('@transactSeat', { timeout: 15000 }).then((interception) => {
//       const statusCode = interception.response.statusCode;
//       const responseBody = interception.response.body;

//       if (statusCode !== 200) {
//         cy.log(`⚠️ Assento ocupado/indisponível na API (Status ${statusCode}). Tentando outro...`);

//         // Adiciona os detalhes do erro no contexto do mochawesome
//         Cypress.log({
//           name: 'API Error Response',
//           message: JSON.stringify(responseBody)
//         });

//         // Fecha o modal de aviso caso ele tenha aparecido na tela
//         cy.get('body').then(($body) => {
//           if ($body.text().includes("Este assento está indisponível")) {
//             cy.contains("Fechar", { timeout: 3000 }).click({ force: true }).catch(() => {});
//           }
//         });

//         // Tenta selecionar outro assento recursivamente
//         return tentarSelecionarAssento();
//       } else {
//         cy.log("✅ Assento reservado com sucesso pela API!");
//       }
//     });
//   };

//   // Inicia a tentativa de seleção
//   tentarSelecionarAssento();

//   // 3. Prossegue para o botão de avançar
//   cy.get("#btn-proceed", { timeout: 90000 }).should("be.visible").and("not.be.disabled");
// });

Cypress.Commands.add("selecionarDoisAssentosAleatorios", () => {
  const selecionar = (tentativas = 0) => {
    if (tentativas > 3) throw new Error("Falha após 3 tentativas.");

    cy.log("⏳ Aguardando mapa...");
    cy.wait(2000);

    cy.get('button.outer-seat[id^="seat-"]:not(:has(.occupied-seat))', { timeout: 90000 })
      .should("be.visible")
      .should("exist")
      .invoke("show")
      .then(($seats) => {
        const ids = $seats.map((i, el) => el.id).get();
        const shuffled = ids.sort(() => 0.5 - Math.random());
        const escolhidos = [shuffled[0], shuffled[1]];

        escolhidos.forEach((id) => {
          cy.get(`#${id}`)
            .scrollIntoView({ offset: { top: -150 } })
            .click()
            .trigger("change");
          cy.wait(1000);
        });
        cy.log("✅ Assentos selecionados no mapa.");
      });
  };

  selecionar();
});

Cypress.Commands.add("selecionarPassagemMelhorPreco", () => {
  // 1. Localizamos o selo de "Melhor preço do dia"
  cy.get(".cheaper-price.active", { timeout: 90000 })
    .should("be.visible")
    .parents(".available") // Sobe até o container da passagem
    .find('button[data-js="buy-ticket"]:not([disabled])', { timeout: 90000 }) // Busca o botão dentro desse container
    .first()
    .scrollIntoView()
    .click({ force: true });

  cy.log("Passagem com o melhor preço do dia selecionada!");
});

Cypress.Commands.add("aceitarTermosSeExistirem", () => {
  cy.get("body").then(($body) => {
    const botao = $body.find(".button-agree");

    if (botao.length > 0) {
      cy.log("Modal detectado. Tentando fechar...");

      cy.wrap(botao).click({ force: true });

      cy.log("Modal de confirmação aceito.");
    } else {
      cy.log("Modal de confirmação não encontrado. Seguindo...");
    }
  });
});

// Cypress.Commands.add("selecionarPassagemSemExperienciaWemobi", () => {
//   cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
//   cy.log("⏳ Aguardando estabilização da página de ofertas...");

//   cy.get("li.list-companies-item", { timeout: 90000 }).should("be.visible");

//   cy.wait(1000);
//   cy.scrollTo("bottom");
//   cy.wait(1000);

//   // 1. Filtra APENAS os cards de empresas que NÃO contêm a "Experiência wemobi"
//   cy.get("li.list-companies-item")
//     .filter((_, el) => {
//       const temWemobi = Cypress.$(el).find('button[data-offer-marketplace-text="Experiência wemobi"]').length > 0;
//       return !temWemobi; // Retorna apenas se NÃO for Experiência wemobi
//     })
//     .then(($empresasOutras) => {
//       // Falha o teste se só existirem passagens com a Experiência wemobi
//       if ($empresasOutras.length === 0) {
//         throw new Error("❌ Teste interrompido: Apenas passagens 'Experiência wemobi' estão disponíveis!");
//       }

//       // 2. Extrai as ofertas válidas das outras empresas
//       const ofertasValidas = [];

//       $empresasOutras.each((_, empresaEl) => {
//         const ofertas = Cypress.$(empresaEl).find('li[data-js^="offer-element-"]:has(.available)');

//         ofertas.each((_, ofertaEl) => {
//           const textoClasse = Cypress.$(ofertaEl).find('[data-js^="classtype"]').text().toUpperCase();
//           const temBotaoAtivo = Cypress.$(ofertaEl).find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

//           if (!textoClasse.includes("CAMA") && temBotaoAtivo) {
//             ofertasValidas.push(ofertaEl);
//           }
//         });
//       });

//       const total = ofertasValidas.length;
//       if (total === 0) throw new Error("❌ Nenhuma oferta válida (não-CAMA e com botão ativo) encontrada fora da Experiência wemobi!");

//       // 3. Sorteia uma oferta entre as empresas tradicionais/parceiras
//       const randomIndex = Math.floor(Math.random() * total);
//       const escolha = ofertasValidas[randomIndex];
//       const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]');

//       cy.log(`🎰 Sorteada opção tradicional/parceira ${randomIndex + 1} de ${total}`);

//       cy.wait(500);
//       cy.wrap($btnCompra)
//         .parents(".available")
//         .invoke("show")

//         .wrap($btnCompra)
//         .invoke("show")
//         .scrollIntoView({ offset: { top: -150 } })
//         .should("exist")
//         .and("not.be.disabled")
//         .click({ force: true });

//       cy.wait(3000);

//       // 4. Trata o modal da madrugada
//       cy.get("body").then(($body) => {
//         if ($body.find('[data-js="button-agree"]').is(":visible")) {
//           cy.log("⚠️ Confirmando modal de madrugada...");
//           cy.get('[data-js="button-agree"]').click({ force: true });

//           cy.wait(2000);
//           cy.url().then((urlAtual) => {
//             if (urlAtual.includes("/disponibilidade")) {
//               cy.wrap($btnCompra).click({ force: true });
//             }
//           });
//         }
//       });
//     });
// });

Cypress.Commands.add("selecionarPassagemSemExperienciaWemobi", () => {
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");

  cy.log("⏳ Aguardando estabilização da página de ofertas...");

  cy.get("li.list-companies-item", { timeout: 90000 }).should("be.visible");

  cy.wait(1000);

  cy.scrollTo("bottom");

  cy.wait(1000);

  // 1. Filtra APENAS os cards de empresas que NÃO contêm a "Experiência wemobi"

  cy.get("li.list-companies-item")

    .filter((_, el) => {
      const temWemobi = Cypress.$(el).find('button[data-offer-marketplace-text="Experiência wemobi"]').length > 0;

      return !temWemobi; // Retorna apenas se NÃO for Experiência wemobi
    })

    .then(($empresasOutras) => {
      // Falha o teste se só existirem passagens com a Experiência wemobi

      if ($empresasOutras.length === 0) {
        throw new Error("❌ Teste interrompido: Apenas passagens 'Experiência wemobi' estão disponíveis!");
      }

      // 2. Extrai as ofertas válidas das outras empresas

      const ofertasValidas = [];

      $empresasOutras.each((_, empresaEl) => {
        const ofertas = Cypress.$(empresaEl).find('li[data-js^="offer-element-"]:has(.available)');

        ofertas.each((_, ofertaEl) => {
          const textoClasse = Cypress.$(ofertaEl).find('[data-js^="classtype"]').text().toUpperCase();

          const temBotaoAtivo = Cypress.$(ofertaEl).find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

          if (!textoClasse.includes("CAMA") && temBotaoAtivo) {
            ofertasValidas.push(ofertaEl);
          }
        });
      });

      const total = ofertasValidas.length;

      if (total === 0) throw new Error("❌ Nenhuma oferta válida (não-CAMA e com botão ativo) encontrada fora da Experiência wemobi!");

      // 3. Sorteia uma oferta entre as empresas tradicionais/parceiras

      const randomIndex = Math.floor(Math.random() * total);

      const escolha = ofertasValidas[randomIndex];

      const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]');

      cy.log(`🎰 Sorteada opção tradicional/parceira ${randomIndex + 1} de ${total}`);

      cy.wait(500);

      cy.wrap($btnCompra)

        .parents(".available")

        .invoke("show")

        .wrap($btnCompra)

        .invoke("show")

        .scrollIntoView({ offset: { top: -150 } })

        .should("exist")

        .and("not.be.disabled")

        .click({ force: true });

      cy.wait(3000);

      // 4. Trata o modal da madrugada

      cy.get("body").then(($body) => {
        if ($body.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");

          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(2000);

          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra).click({ force: true });
            }
          });
        }
      });
    });
});

// Cypress.Commands.add("selecionarPassagemExperienciaWemobi", () => {
//   cy.get(".container-max-width-1400 > :nth-child(4)").should("be.visible");
//   cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
//   cy.log("⏳ Aguardando estabilização da página de ofertas...");

//   cy.get("li.list-companies-item", { timeout: 90000 }).should("be.visible");

//   // 1. VERIFICAÇÃO INICIAL GLOBAL: Procura se o bug do template (R\$$price$decimal) está visível na página atual
//   // cy.get("body").then(($body) => {
//   //   const textoPagina = $body.text();
//   //   const temErroTemplateGlobal = textoPagina.includes("$price") || textoPagina.includes("$decimal");
//   //   if (temErroTemplateGlobal) {
//   //     cy.log("⚠️ Bug de template (R$$price$decimal) detetado na data atual. Avançando um dia no calendário...");

//   //     // Clica no seletor para avançar um dia
//   //     cy.get(":nth-child(5) > .prev-date").should("be.visible").click({ force: true });

//   //     // Aguarda os novos resultados carregarem após a mudança de dia
//   //     cy.wait(4000);
//   //   } else {
//   //     cy.log("✅ Nenhum erro de template global detetado na data atual.");
//   //   }
//   // });

//   // 2. LOGICA ORIGINAL DA WEMOBI (Mantida exatamente como você pediu, limpa e intacta)
//   cy.get("li.list-companies-item")
//     .filter((_, el) => {
//       return Cypress.$(el).find('button[data-offer-marketplace-text="Experiência wemobi"]').length > 0;
//     })
//     .then(($empresasWemobi) => {
//       // Falha o teste se não houver nenhuma empresa com a Experiência wemobi na página atual
//       if ($empresasWemobi.length === 0) {
//         throw new Error("❌ Teste interrompido: Nenhuma passagem 'Experiência wemobi' foi encontrada!");
//       }

//       // Extrai as ofertas válidas contidas APENAS nos cards da Experiência wemobi
//       const ofertasValidas = [];

//       $empresasWemobi.each((_, empresaEl) => {
//         const ofertas = Cypress.$(empresaEl).find('li[data-js^="offer-element-"]:has(.available)');

//         ofertas.each((_, ofertaEl) => {
//           const textoClasse = Cypress.$(ofertaEl).find('[data-js^="classtype"]').text().toUpperCase();
//           const temBotaoAtivo = Cypress.$(ofertaEl).find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

//           if (!textoClasse.includes("CAMA") && temBotaoAtivo) {
//             ofertasValidas.push(ofertaEl);
//           }
//         });
//       });

//       const total = ofertasValidas.length;
//       if (total === 0) throw new Error("❌ Nenhuma oferta válida (não-CAMA e com botão ativo) encontrada na Experiência wemobi!");

//       // Sorteia uma oferta entre as válidas
//       const randomIndex = Math.floor(Math.random() * total);
//       const escolha = ofertasValidas[randomIndex];
//       const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]');

//       cy.log(`🎰 Sorteada opção Experiência wemobi ${randomIndex + 1} de ${total}`);

//       cy.wait(500);
//       cy.wrap($btnCompra)
//         .parents(".available")
//         .invoke("show")
//         .wrap($btnCompra)
//         .invoke("show")
//         .scrollIntoView({ offset: { top: -150 } })
//         .should("exist")
//         .and("not.be.disabled")
//         .click({ force: true });

//       cy.wait(3000);

//       // Trata o modal da madrugada caso apareça
//       cy.get("body").then(($bodyModal) => {
//         if ($bodyModal.find('[data-js="button-agree"]').is(":visible")) {
//           cy.log("⚠️ Confirmando modal de madrugada...");
//           cy.get('[data-js="button-agree"]').click({ force: true });

//           cy.wait(3000);
//           cy.url().then((urlAtual) => {
//             if (urlAtual.includes("/disponibilidade")) {
//               cy.wrap($btnCompra).click({ force: true });
//             }
//           });
//         }
//       });
//     });
// });

// Cypress.Commands.add("selecionarPassagemExperienciaWemobi", () => {
//   cy.get(".container-max-width-1400 > :nth-child(4)").should("be.visible");
//   cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
//   cy.log("⏳ Aguardando estabilização da página de ofertas...");

//   cy.get("li.list-companies-item", { timeout: 90000 }).should("be.visible");

//   // 1. VERIFICAÇÃO INICIAL GLOBAL: Procura se o bug do template (R\$$price$decimal) está visível na página atual
//   // cy.get("body").then(($body) => {
//   //   const textoPagina = $body.text();
//   //   const temErroTemplateGlobal = textoPagina.includes("$price") || textoPagina.includes("$decimal");
//   //   if (temErroTemplateGlobal) {
//   //     cy.log("⚠️ Bug de template (R$$price$decimal) detetado na data atual. Avançando um dia no calendário...");

//   //     // Clica no seletor para avançar um dia
//   //     cy.get(":nth-child(5) > .prev-date").should("be.visible").click({ force: true });

//   //     // Aguarda os novos resultados carregarem após a mudança de dia
//   //     cy.wait(4000);
//   //   } else {
//   //     cy.log("✅ Nenhum erro de template global detetado na data atual.");
//   //   }
//   // });

//   // 2. LOGICA ORIGINAL DA WEMOBI (Mantida exatamente como você pediu, limpa e intacta)
//   cy.get("li.list-companies-item")
//     .filter((_, el) => {
//       return Cypress.$(el).find('button[data-offer-marketplace-text="Experiência wemobi"]').length > 0;
//     })
//     .then(($empresasWemobi) => {
//       // Falha o teste se não houver nenhuma empresa com a Experiência wemobi na página atual
//       if ($empresasWemobi.length === 0) {
//         throw new Error("❌ Teste interrompido: Nenhuma passagem 'Experiência wemobi' foi encontrada!");
//       }

//       // Extrai as ofertas válidas contidas APENAS nos cards da Experiência wemobi
//       const ofertasValidas = [];

//       $empresasWemobi.each((_, empresaEl) => {
//         const ofertas = Cypress.$(empresaEl).find('li[data-js^="offer-element-"]:has(.available)');

//         ofertas.each((_, ofertaEl) => {
//           const textoClasse = Cypress.$(ofertaEl).find('[data-js^="classtype"]').text().toUpperCase();
//           const temBotaoAtivo = Cypress.$(ofertaEl).find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

//           if (!textoClasse.includes("CAMA") && temBotaoAtivo) {
//             ofertasValidas.push(ofertaEl);
//           }
//         });
//       });
//       cy.scrollTo("bottom");

//       const total = ofertasValidas.length;
//       if (total === 0) throw new Error("❌ Nenhuma oferta válida (não-CAMA e com botão ativo) encontrada na Experiência wemobi!");

//       // Sorteia uma oferta entre as válidas
//       const randomIndex = Math.floor(Math.random() * total);
//       const escolha = ofertasValidas[randomIndex];
//       const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]');

//       cy.log(`🎰 Sorteada opção Experiência wemobi ${randomIndex + 1} de ${total}`);

//       cy.wait(500);
//       // cy.wait(1000);

//       // Correção aplicada: garante o scroll, visibilidade e força o clique de forma estável
//       cy.wrap($btnCompra)
//         .scrollIntoView({ offset: { top: -150 } })
//         .should("be.visible")
//         .click({ force: true });

//       cy.wait(3000);

//       // Trata o modal da madrugada caso apareça
//       cy.get("body").then(($bodyModal) => {
//         if ($bodyModal.find('[data-js="button-agree"]').is(":visible")) {
//           cy.log("⚠️ Confirmando modal de madrugada...");
//           cy.get('[data-js="button-agree"]').click({ force: true });

//           cy.wait(3000);
//           cy.url().then((urlAtual) => {
//             if (urlAtual.includes("/disponibilidade")) {
//               cy.wrap($btnCompra)
//                 .scrollIntoView({ offset: { top: -150 } })
//                 .click({ force: true });
//             }
//           });
//         }
//       });
//     });
// });

Cypress.Commands.add("selecionarPassagemExperienciaWemobi", () => {
  cy.get(".container-max-width-1400 > :nth-child(4)").should("be.visible");
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
  cy.log("⏳ Aguardando estabilização da página de ofertas...");

  cy.get("li.list-companies-item", { timeout: 90000 }).should("be.visible");

  const tentarComRolagem = (tentativa = 1) => {
    cy.log(`🔄 Tentativa ${tentativa} de encontrar passagens disponíveis...`);

    // Busca botões de compra da Experiência Wemobi que NÃO estejam desabilitados (ou seja, com .available e sem disabled)
    cy.get("li.list-companies-item").then(($empresas) => {
      const $empresasWemobi = $empresas.filter((_, el) => {
        return Cypress.$(el).find('button[data-offer-marketplace-text="Experiência wemobi"]').length > 0;
      });

      const botoesDisponiveis = [];

      $empresasWemobi.each((_, empresaEl) => {
        // Encontra todos os botões de compra ativos e que não sejam da classe CAMA
        const ofertas = Cypress.$(empresaEl).find('li[data-js^="offer-element-"]:has(.available)');

        ofertas.each((_, ofertaEl) => {
          const textoClasse = Cypress.$(ofertaEl).find('[data-js^="classtype"]').text().toUpperCase();
          const $btn = Cypress.$(ofertaEl).find('button[data-js="buy-ticket"]:not([disabled])');

          if (!textoClasse.includes("CAMA") && $btn.length > 0) {
            botoesDisponiveis.push($btn[0]);
          }
        });
      });

      // SE NÃO ENCONTROU NENHUM BOTÃO E AINDA TENTOU POUCAS VEZES, ROLA A TELA
      if (botoesDisponiveis.length === 0 && tentativa < 4) {
        cy.log("⚠️ Nenhum botão de compra visível na tela. Rolando para baixo para carregar mais...");
        cy.scrollTo("bottom", { ensureScrollable: false });
        cy.wait(2000);
        return tentarComRolagem(tentativa + 1);
      }

      // SE CONTINUAR SEM NENHUM APÓS ROLAR, FALHA O TESTE COM AVISO CLARO
      if (botoesDisponiveis.length === 0) {
        throw new Error("❌ Nenhuma passagem válida (não-CAMA e com botão ativo) encontrada na Experiência wemobi após rolar a página!");
      }

      // SE ENCONTROU, SORTEIA UMA E CLICA
      const randomIndex = Math.floor(Math.random() * botoesDisponiveis.length);
      const $btnCompra = Cypress.$(botoesDisponiveis[randomIndex]);

      cy.log(`🎰 Sorteada 1 opção entre ${botoesDisponiveis.length} disponíveis na Experiência wemobi.`);

      cy.wrap($btnCompra)
        .scrollIntoView({ offset: { top: -150 } })
        .should("be.visible")
        .click({ force: true });

      cy.wait(3000);

      // Trata o modal da madrugada caso apareça
      cy.get("body").then(($bodyModal) => {
        if ($bodyModal.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");
          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(3000);
          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra)
                .scrollIntoView({ offset: { top: -150 } })
                .click({ force: true });
            }
          });
        }
      });
    });
  };

  // Inicia o processo
  tentarComRolagem();
});
// Cypress.Commands.add("selecionarPassagemExperienciaWemobi", () => {
//   const tentarBuscarOuAvancar = (tentativa = 1, maxTentativas = 5) => {
//     if (tentativa > maxTentativas) {
//       throw new Error(`❌ Teste interrompido: Nenhuma passagem 'Experiência wemobi' válida foi encontrada após ${maxTentativas} tentativas de mudança de data!`);
//     }

//     cy.log(`🔄 [Tentativa ${tentativa}/${maxTentativas}] Verificando disponibilidade da Experiência wemobi...`);

//     cy.get(".container-max-width-1400 > :nth-child(4)").should("be.visible");
//     cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
//     cy.log("⏳ Aguardando estabilização da página de ofertas...");

//     cy.get("li.list-companies-item", { timeout: 90000 }).should("be.visible");

//     // 1. VERIFICAÇÃO INICIAL GLOBAL: Procura se o bug do template (R\$$price$decimal) está visível na página atual
//     cy.get("body").then(($body) => {
//       const textoPagina = $body.text();
//       const temErroTemplateGlobal = textoPagina.includes("$price") || textoPagina.includes("$decimal");

//       if (temErroTemplateGlobal) {
//         cy.log("⚠️ Bug de template (R$$price$decimal) detetado na data atual. Avançando um dia no calendário...");

//         // Clica no seletor para avançar um dia
//         cy.get(":nth-child(5) > .prev-date").should("be.visible").click({ force: true });

//         // Aguarda os novos resultados carregarem após a mudança de dia
//         cy.wait(4000);
//         return tentarBuscarOuAvancar(tentativa + 1, maxTentativas);
//       } else {
//         cy.log("✅ Nenhum erro de template global detetado na data atual.");
//       }

//       // 2. LOGICA ORIGINAL DA WEMOBI COM TRATATIVA DE AVANÇAR CASO NÃO ENCONTRE
//       cy.get("li.list-companies-item")
//         .filter((_, el) => {
//           return Cypress.$(el).find('button[data-offer-marketplace-text="Experiência wemobi"]').length > 0;
//         })
//         .then(($empresasWemobi) => {
//           // Se não houver nenhuma empresa com a Experiência wemobi, avança o dia em vez de quebrar
//           if ($empresasWemobi.length === 0) {
//             cy.log("⚠️ Nenhuma passagem 'Experiência wemobi' encontrada na data atual. Avançando um dia...");

//             cy.get(".nearby-cards > :nth-child(4) > .focusable").should("be.visible").click({ force: true });

//             cy.wait(4000);
//             return tentarBuscarOuAvancar(tentativa + 1, maxTentativas);
//           }

//           // Extrai as ofertas válidas contidas APENAS nos cards da Experiência wemobi
//           const ofertasValidas = [];

//           $empresasWemobi.each((_, empresaEl) => {
//             const ofertas = Cypress.$(empresaEl).find('li[data-js^="offer-element-"]:has(.available)');

//             ofertas.each((_, ofertaEl) => {
//               const textoClasse = Cypress.$(ofertaEl).find('[data-js^="classtype"]').text().toUpperCase();
//               const temBotaoAtivo = Cypress.$(ofertaEl).find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

//               if (!textoClasse.includes("CAMA") && temBotaoAtivo) {
//                 ofertasValidas.push(ofertaEl);
//               }
//             });
//           });

//           const total = ofertasValidas.length;

//           // Se encontrou o bloco da Wemobi mas nenhuma oferta é válida, avança o dia
//           if (total === 0) {
//             cy.log("⚠️ Encontrou a Experiência wemobi, mas nenhuma oferta válida (não-CAMA e com botão ativo). Avançando um dia...");

//             cy.get(".nearby-cards > :nth-child(4) > .focusable").should("be.visible").click({ force: true });

//             cy.wait(4000);
//             return tentarBuscarOuAvancar(tentativa + 1, maxTentativas);
//           }

//           // Sorteia uma oferta entre as válidas (FLUXO ORIGINAL PRESERVADO)
//           const randomIndex = Math.floor(Math.random() * total);
//           const escolha = ofertasValidas[randomIndex];
//           const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]');

//           cy.log(`🎰 Sorteada opção Experiência wemobi ${randomIndex + 1} de ${total}`);

//           cy.wait(500);
//           cy.wrap($btnCompra)
//             .parents(".available")
//             .invoke("show")
//             .wrap($btnCompra)
//             .invoke("show")
//             .scrollIntoView({ offset: { top: -150 } })
//             .should("exist")
//             .and("not.be.disabled")
//             .click({ force: true });

//           cy.wait(3000);

//           // Trata o modal da madrugada caso apareça
//           cy.get("body").then(($bodyModal) => {
//             if ($bodyModal.find('[data-js="button-agree"]').is(":visible")) {
//               cy.log("⚠️ Confirmando modal de madrugada...");
//               cy.get('[data-js="button-agree"]').click({ force: true });

//               cy.wait(3000);
//               cy.url().then((urlAtual) => {
//                 if (urlAtual.includes("/disponibilidade")) {
//                   cy.wrap($btnCompra).click({ force: true });
//                 }
//               });
//             }
//           });
//         });
//     });
//   };

//   // Inicia o processo
//   tentarBuscarOuAvancar();
// });

Cypress.Commands.add("selecionarPassagemAleatoria", () => {
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
  cy.log("⏳ Aguardando estabilização da página de ofertas...");
  // cy.wait(1000);
  // cy.scrollTo("bottom");
  // cy.wait(1000);
  // cy.scrollTo("bottom");

  cy.get('li[data-js^="offer-element-"]', { timeout: 90000 }).should("be.visible");

  cy.wait(1000);

  cy.get('li[data-js^="offer-element-"]:has(.available)', { timeout: 90000 })
    .should("exist")
    .invoke("show")
    .then(($ofertas) => {
      const ofertasValidas = $ofertas.filter((i, el) => {
        const $oferta = Cypress.$(el);

        const textoClasse = $oferta.find('[data-js^="classtype"]').text().toUpperCase();

        const textoOferta = $oferta.text();

        const temBotaoAtivo = $oferta.find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

        const temPrecoInvalido = textoOferta.includes("R$$price$decimal").log("❌ Preço inválido detectado, ignorando o R$$price$decimal...");

        return !textoClasse.includes("CAMA") && temBotaoAtivo && !temPrecoInvalido;
      });

      const total = ofertasValidas.length;
      if (total === 0) throw new Error("Nenhuma passagem válida encontrada!");

      const randomIndex = Math.floor(Math.random() * total);
      const escolha = ofertasValidas[randomIndex];
      const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]', { timeout: 90000 });

      cy.log(`🎰 Sorteada opção ${randomIndex + 1} de ${total}`);

      cy.wait(500);
      cy.wrap($btnCompra)
        .parents(".available")
        .invoke("show")

        .wrap($btnCompra)
        .invoke("show")
        .scrollIntoView({ offset: { top: -150 } })
        .should("exist")
        .and("not.be.disabled")
        .click({ force: true });

      // Aumentei para 3s para garantir que o erro de 'servicesList' não ocorra
      cy.wait(3000);

      cy.get("body").then(($body) => {
        if ($body.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");
          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(3000);
          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra).click({ force: true }).parent();
            }
          });
        }
      });
    });
});

Cypress.Commands.add("selecionarPassagemAleatoriaExpressoSul", () => {
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
  cy.log("⏳ Aguardando estabilização da página de ofertas...");

  cy.get('li[data-js^="offer-element-"]', { timeout: 90000 }).should("be.visible");

  cy.wait(1000);

  cy.get('li[data-js^="offer-element-"]:has(.available)', { timeout: 90000 })
    .should("exist")
    .invoke("show")
    .then(($ofertas) => {
      const ofertasValidas = $ofertas.filter((i, el) => {
        const $oferta = Cypress.$(el);

        // 1. Tipo da classe (filtra CAMA)
        const textoClasse = $oferta.find('[data-js^="classtype"]').text().toUpperCase();

        // 2. Botão de compra ativo
        const temBotaoAtivo = $oferta.find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

        // 3. Validação do Preço Renderizado:
        // Verifica se existe o elemento de preço e se ele NÃO possui as tags de template brutas
        const $spanPreco = $oferta.find('[data-js="priceLabel"]');
        const textoPrecoLabel = $spanPreco.length > 0 ? $spanPreco.text() : "";

        // Se o span tiver a string '$price', significa que o JS da página ainda não aplicou o valor real
        const estaQuebrado = textoPrecoLabel.includes("$price");

        return !textoClasse.includes("CAMA") && temBotaoAtivo && !estaQuebrado;
      });

      const total = ofertasValidas.length;
      if (total === 0) throw new Error("Nenhuma passagem válida encontrada!");

      const randomIndex = Math.floor(Math.random() * total);
      const escolha = ofertasValidas[randomIndex];
      const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]', { timeout: 90000 });

      cy.log(`🎰 Sorteada opção ${randomIndex + 1} de ${total}`);

      cy.wait(500);
      cy.wrap($btnCompra)
        .parents(".available")
        .invoke("show")

        .wrap($btnCompra)
        .invoke("show")
        .scrollIntoView({ offset: { top: -150 } })
        .should("exist")
        .and("not.be.disabled")
        .click({ force: true });

      cy.wait(3000);

      cy.get("body").then(($body) => {
        if ($body.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");
          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(3000);
          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra).click({ force: true }).parent();
            }
          });
        }
      });
    });
});

Cypress.Commands.add("selecionarPassagemAleatoriaODP", () => {
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
  cy.log("⏳ Aguardando estabilização da página de ofertas...");

  cy.get('li[data-js^="offer-element-"]', { timeout: 90000 }).should("be.visible");

  cy.wait(1000);

  cy.get('li[data-js^="offer-element-"]:has(.available)', { timeout: 90000 })
    .should("exist")
    .invoke("show")
    .then(($ofertas) => {
      const ofertasValidas = $ofertas.filter((i, el) => {
        const $oferta = Cypress.$(el);

        // 1. Botão de compra ativo (aceita qualquer classe, incluindo CAMA)
        const temBotaoAtivo = $oferta.find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

        // 2. Validação do Preço Renderizado
        const $spanPreco = $oferta.find('[data-js="priceLabel"]');
        const textoPrecoLabel = $spanPreco.length > 0 ? $spanPreco.text() : "";
        const estaQuebrado = textoPrecoLabel.includes("$price");

        return temBotaoAtivo && !estaQuebrado;
      });

      const total = ofertasValidas.length;
      if (total === 0) {
        throw new Error("Nenhuma passagem disponível válida encontrada!");
      }

      const randomIndex = Math.floor(Math.random() * total);
      const escolha = ofertasValidas[randomIndex];
      const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]').first();
      const classeEscolhida = Cypress.$(escolha).find('[data-js^="classtype"]').text().trim() || "Não informada";

      cy.log(`🎰 Sorteada opção ${randomIndex + 1} de ${total} (Classe: ${classeEscolhida})`);

      cy.wait(500);
      cy.wrap($btnCompra).parents(".available").invoke("show");

      cy.wrap($btnCompra)
        .invoke("show")
        .scrollIntoView({ offset: { top: -150 } })
        .should("exist")
        .and("not.be.disabled")
        .click({ force: true });

      cy.wait(3000);

      cy.get("body").then(($body) => {
        if ($body.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");
          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(3000);
          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra).click({ force: true });
            }
          });
        }
      });
    });
});

Cypress.Commands.add("selecionarPassagemAleatoria1", () => {
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
  cy.log("⏳ Aguardando estabilização da página de ofertas...");

  cy.get('li[data-js^="offer-element-"]', { timeout: 90000 }).should("be.visible");

  cy.wait(1000);

  cy.get('li[data-js^="offer-element-"]:has(.available)', { timeout: 90000 })
    .should("exist")
    .invoke("show")
    .then(($ofertas) => {
      const ofertasValidas = $ofertas.filter((i, el) => {
        const $oferta = Cypress.$(el);

        // 1. Tipo da classe (filtra CAMA)
        const textoClasse = $oferta.find('[data-js^="classtype"]').text().toUpperCase();

        // 2. Botão de compra ativo
        const temBotaoAtivo = $oferta.find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

        // 3. Validação do Preço Renderizado
        const $spanPreco = $oferta.find('[data-js="priceLabel"]');
        const textoPrecoLabel = $spanPreco.length > 0 ? $spanPreco.text() : "";
        const estaQuebrado = textoPrecoLabel.includes("$price");

        // 4. Validação da Empresa / Operadora (Ignora a Cometa)
        // const $imgEmpresa = $oferta.find('.managed-by img[data-js="imgCompany"]');
        // const altEmpresa = ($imgEmpresa.attr("alt") || "").toLowerCase();
        // const srcEmpresa = ($imgEmpresa.attr("src") || "").toLowerCase();

        // Verifica se a passagem é operada pela Cometa
        // const eCometa = altEmpresa.includes("cometa") || srcEmpresa.includes("cometa");

        // Retorna TRUE apenas se NÃO for Cometa
        return !textoClasse.includes("CAMA") && temBotaoAtivo && !estaQuebrado;
      });

      const total = ofertasValidas.length;
      if (total === 0) throw new Error("Nenhuma passagem válida encontrada (todas as ofertas eram Cometa ou indisponíveis)!");

      const randomIndex = Math.floor(Math.random() * total);
      const escolha = ofertasValidas[randomIndex];
      const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]', { timeout: 90000 });

      cy.log(`🎰 Sorteada opção ${randomIndex + 1} de ${total} (Excluindo Cometa)`);

      cy.wait(500);
      cy.wrap($btnCompra)
        .parents(".available")
        .invoke("show")

        .wrap($btnCompra)
        .invoke("show")
        .scrollIntoView({ offset: { top: -150 } })
        .should("exist")
        .and("not.be.disabled")
        .click({ force: true });

      cy.wait(3000);

      cy.get("body").then(($body) => {
        if ($body.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");
          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(3000);
          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra).click({ force: true }).parent();
            }
          });
        }
      });
    });
});

// Cypress.Commands.add("selecionarPassagemAleatoriaODP", () => {
//   cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
//   cy.log("⏳ Aguardando estabilização da página de ofertas...");

//   cy.get('li[data-js^="offer-element-"]', { timeout: 90000 }).should("be.visible");

//   cy.wait(1000);

//   cy.get('li[data-js^="offer-element-"]:has(.available)', { timeout: 90000 })
//     .should("exist")
//     .invoke("show")
//     .then(($ofertas) => {
//       // Filtra ofertas por tipo (CAMA ou não), com botão ativo e preço renderizado
//       const filtrarOfertas = (apenasCama) =>
//         $ofertas.filter((i, el) => {
//           const $oferta = Cypress.$(el);

//           const textoClasse = $oferta.find('[data-js^="classtype"]').text().toUpperCase();
//           const ehCama = textoClasse.includes("CAMA");

//           const temBotaoAtivo = $oferta.find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

//           const $spanPreco = $oferta.find('[data-js="priceLabel"]');
//           const textoPrecoLabel = $spanPreco.length > 0 ? $spanPreco.text() : "";
//           const estaQuebrado = textoPrecoLabel.includes("$price");

//           return ehCama === apenasCama && temBotaoAtivo && !estaQuebrado;
//         });

//       // Prioridade: passagens comuns. Sem nenhuma, cai para CAMA para o teste não falhar.
//       let ofertasValidas = filtrarOfertas(false);
//       if (ofertasValidas.length === 0) {
//         cy.log("⚠️ Sem passagens comuns disponíveis — usando passagens CAMA");
//         ofertasValidas = filtrarOfertas(true);
//       }

//       const total = ofertasValidas.length;
//       if (total === 0) throw new Error("Nenhuma passagem válida encontrada (nem comum nem CAMA disponível)!");

//       const randomIndex = Math.floor(Math.random() * total);
//       const escolha = ofertasValidas[randomIndex];
//       const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]', { timeout: 90000 });

//       cy.log(`🎰 Sorteada opção ${randomIndex + 1} de ${total}`);

//       cy.wait(500);
//       cy.wrap($btnCompra)
//         .parents(".available")
//         .invoke("show")

//         .wrap($btnCompra)
//         .invoke("show")
//         .scrollIntoView({ offset: { top: -150 } })
//         .should("exist")
//         .and("not.be.disabled")
//         .click({ force: true });

//       cy.wait(3000);

//       cy.get("body").then(($body) => {
//         if ($body.find('[data-js="button-agree"]').is(":visible")) {
//           cy.log("⚠️ Confirmando modal de madrugada...");
//           cy.get('[data-js="button-agree"]').click({ force: true });

//           cy.wait(3000);
//           cy.url().then((urlAtual) => {
//             if (urlAtual.includes("/disponibilidade")) {
//               cy.wrap($btnCompra).click({ force: true }).parent();
//             }
//           });
//         }
//       });
//     });
// });

Cypress.Commands.add("selecionarPassagemAleatoriaRR", () => {
  cy.contains("ESCOLHER PASSAGENS", { timeout: 90000 }).should("be.visible");
  cy.log("⏳ Aguardando estabilização da página de ofertas...");

  cy.get('li[data-js^="offer-element-"]', { timeout: 90000 }).should("be.visible");

  cy.wait(1000);

  cy.get('li[data-js^="offer-element-"]:has(.available)', { timeout: 90000 })
    .should("exist")
    .invoke("show")
    .then(($ofertas) => {
      const ofertasValidas = $ofertas.filter((i, el) => {
        const $oferta = Cypress.$(el);

        // 1. Tipo da classe (filtra CAMA)
        const textoClasse = $oferta.find('[data-js^="classtype"]').text().toUpperCase();

        // 2. Botão de compra ativo
        const temBotaoAtivo = $oferta.find('button[data-js="buy-ticket"]:not([disabled])').length > 0;

        // 3. Validação do Preço Renderizado
        const $spanPreco = $oferta.find('[data-js="priceLabel"]');
        const textoPrecoLabel = $spanPreco.length > 0 ? $spanPreco.text() : "";
        const estaQuebrado = textoPrecoLabel.includes("$price");

        // 4. Validação da Empresa / Operadora (Ignora a Cometa)
        const $imgEmpresa = $oferta.find('.managed-by img[data-js="imgCompany"]');
        const altEmpresa = ($imgEmpresa.attr("alt") || "").toLowerCase();
        const srcEmpresa = ($imgEmpresa.attr("src") || "").toLowerCase();

        // Verifica se a passagem é operada pela Cometa
        const eCometa = altEmpresa.includes("cometa") || srcEmpresa.includes("cometa");

        // Retorna TRUE apenas se NÃO for Cometa
        return !textoClasse.includes("CAMA") && temBotaoAtivo && !estaQuebrado && !eCometa;
      });

      const total = ofertasValidas.length;
      if (total === 0) throw new Error("Nenhuma passagem válida encontrada (todas as ofertas eram Cometa ou indisponíveis)!");

      const randomIndex = Math.floor(Math.random() * total);
      const escolha = ofertasValidas[randomIndex];
      const $btnCompra = Cypress.$(escolha).find('button[data-js="buy-ticket"]', { timeout: 90000 });

      cy.log(`🎰 Sorteada opção ${randomIndex + 1} de ${total} (Excluindo Cometa)`);

      cy.wait(500);
      cy.wrap($btnCompra)
        .parents(".available")
        .invoke("show")

        .wrap($btnCompra)
        .invoke("show")
        .scrollIntoView({ offset: { top: -150 } })
        .should("exist")
        .and("not.be.disabled")
        .click({ force: true });

      cy.wait(3000);

      cy.get("body").then(($body) => {
        if ($body.find('[data-js="button-agree"]').is(":visible")) {
          cy.log("⚠️ Confirmando modal de madrugada...");
          cy.get('[data-js="button-agree"]').click({ force: true });

          cy.wait(3000);
          cy.url().then((urlAtual) => {
            if (urlAtual.includes("/disponibilidade")) {
              cy.wrap($btnCompra).click({ force: true }).parent();
            }
          });
        }
      });
    });
});

Cypress.Commands.add("selecionarDataViagem", (range = 5) => {
  cy.get("#input-date-trip").then(($days) => {
    const proximosDias = $days.slice(0, range);
    const randomIndex = Math.floor(Math.random() * proximosDias.length);
    cy.wrap(proximosDias[randomIndex]).click({ force: true });
  });
});

Cypress.Commands.add("fecharModalCupom", () => {
  cy.get("#header-navbar > :nth-child(5)").then(($el) => {
    if ($el.length > 0) {
      cy.wrap($el).invoke("remove");
    }
  });
});

Cypress.Commands.add("fecharModalOutlet", () => {
  cy.get(".QSIWebResponsiveDialog-Layout1-SI_5q1nvjK5caHM6p0_content").then(($el) => {
    if ($el.length > 0) {
      cy.wrap($el).invoke("remove");
    }
  });
});

Cypress.Commands.add("fecharModalGiro", () => {
  cy.wait(1000);
  cy.get("body").then(($body) => {
    if ($body.find(".QSIWebResponsiveDialog-Layout1-SI_a5XuRtOQsuZ5iTA_content").length > 0 && $body.find(".QSIWebResponsiveDialog-Layout1-SI_a5XuRtOQsuZ5iTA_content").is(":visible")) {
      cy.log("⚠️ Modal detectado — fechando...");
      cy.get(".QSIWebResponsiveDialog-Layout1-SI_a5XuRtOQsuZ5iTA_close-btn").click({ force: true });
      cy.get(".QSIWebResponsiveDialog-Layout1-SI_a5XuRtOQsuZ5iTA_content").should("not.exist");
    } else {
      cy.log("✅ Sem modal na tela");
    }
  });
});

Cypress.Commands.add("fecharModalUpgradePoltrona", () => {
  cy.get("body").then(($body) => {
    cy.wait(2000);
    if ($body.find(".modal-upsell-v2-body").length > 0 && $body.find(".modal-upsell-v2-body").is(":visible")) {
      cy.log("⚠️ Modal de upgrade detectado — fechando...");
      cy.get(".modal-upsell-v2-body", { timeout: 90000 }).should("be.visible");
      cy.get(".modal-upsell-v2-header__close > .jca-ico-close").click({ force: true });
    } else {
      cy.log("✅ Sem modal de upgrade");
    }
  });
});

Cypress.Commands.add("fecharModalUpgradePoltronaUTP", () => {
  cy.wait(3000);
  cy.get("body").then(($body) => {
    if ($body.find(".modal-upsell-v2-header").length > 0 && $body.find(".modal-upsell-v2-header").is(":visible")) {
      cy.log("⚠️ Modal de upgrade detectado — fechando...");
      cy.get(".modal-upsell-v2-header__close > .jca-ico-close").click({ force: true });
    } else {
      cy.log("✅ Sem modal de upgrade");
    }
  });
});

Cypress.Commands.add("selecionarCidadeSugerida", (cidade) => {
  cy.get(".ui-autocomplete-category").contains("Origens mais buscadas").should("be.visible");

  cy.get(".ui-menu-item").contains(cidade).click();
});

// cy.selecionarCidadeSugerida("São Paulo - Rodoviária Tietê (SP)");
// cy.selecionarCidadeSugerida("Curitiba - Terminal Rodoviário (PR)");

Cypress.Commands.add("selecionarPeriodoEstadia", (diasDeEstadia = 3) => {
  // 1. Busca apenas os botões de dia que estão habilitados para clique
  cy.get('tbody.rdp-tbody button[name="day"]:not([disabled])').then(($botoesValidos) => {
    // Garantir que temos dias suficientes no calendário para a estadia
    const limiteMaximo = $botoesValidos.length - diasDeEstadia;

    // 2. Sorteia o índice do dia de Check-in (Ida)
    const indiceCheckIn = Math.floor(Math.random() * limiteMaximo);

    // 3. Define o índice do dia de Check-out (Volta) baseado no intervalo
    const indiceCheckOut = indiceCheckIn + diasDeEstadia;

    // 4. Clica no Check-in (Ida)
    cy.wrap($botoesValidos[indiceCheckIn]).click({ force: true });

    // Pequena pausa técnica opcional para o calendário processar o primeiro clique
    cy.wait(500);

    // 5. Clica no Check-out (Volta)
    cy.wrap($botoesValidos[indiceCheckOut]).click({ force: true });

    // Exibe no log do Cypress os dias clicados para conferência
    const diaIda = $botoesValidos[indiceCheckIn].textContent.trim();
    const diaVolta = $botoesValidos[indiceCheckOut].textContent.trim();
    cy.log(`📅 Período Selecionado: Dia ${diaIda} até Dia ${diaVolta} (${diasDeEstadia} noites)`);
  });
});

Cypress.Commands.add("limpezaTotal", () => {
  // 1. Limpa a trindade básica
  cy.clearAllCookies();
  cy.clearAllLocalStorage();
  cy.clearAllSessionStorage();

  // 2. Limpa cache de rede via protocolo do Chrome
  Cypress.automation("remote:debugger:protocol", {
    command: "Network.clearBrowserCache",
  });

  // 3. Remove Service Workers apenas se a página permitir
  cy.window({ log: false }).then((win) => {
    try {
      // Evita o erro InvalidStateError ignorando páginas about:blank
      if ("serviceWorker" in win.navigator && win.location.protocol !== "about:") {
        win.navigator.serviceWorker
          .getRegistrations()
          .then((registrations) => {
            registrations.forEach((registration) => registration.unregister());
          })
          .catch(() => {
            // Se o navegador bloquear a promessa, ignora silenciosamente
          });
      }
    } catch (e) {
      // Ignora falhas síncronas de permissão
    }
  });

  // 4. Limpa IndexedDB apenas se a página permitir
  cy.window({ log: false }).then((win) => {
    try {
      if (win.indexedDB && win.location.protocol !== "about:") {
        win.indexedDB
          .databases()
          .then((dbs) => {
            dbs.forEach((db) => win.indexedDB.deleteDatabase(db.name));
          })
          .catch(() => {});
      }
    } catch (e) {}
  });
});

Cypress.Commands.add("selecionarTopRotaCometa", () => {
  const topRotas = [
    {
      origem: "São Paulo (Rod. Tietê) (SP)",
      origemXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
      destino: "Belo Horizonte - Terminal Rodoviário (MG)",
      destinoXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
    },
    {
      origem: "Belo Horizonte - Terminal Rodoviário (MG)",
      origemXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
      destino: "São Paulo (Rod. Tietê) (SP)",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    },
    {
      origem: "São Paulo (Rod. Barra Funda) (SP)",
      origemXpath: '//*[@id="São-Paulo-(Rod.-Barra-Funda)-(SP)"]/p[1]',
      destino: "São José do Rio Preto (Rodoviária) (SP)",
      destinoXpath: '//*[@id="São-José-do-Rio-Preto-(Rodoviária)-(SP)"]/p[1]',
    },
    {
      origem: "São José do Rio Preto (Rodoviária) (SP)",
      origemXpath: '//*[@id="São-José-do-Rio-Preto-(Rodoviária)-(SP)"]/p[1]',
      destino: "São Paulo (Rod. Barra Funda) (SP)",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Barra-Funda)-(SP)"]/p[1]',
    },
    {
      origem: "Curitiba (PR)",
      origemXpath: '//*[@id="Curitiba-(PR)"]/p[1]',
      destino: "São Paulo (Rod. Tietê) (SP)",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click().type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click().type(rotaEscolhida.destino, { delay: 100 }).should("exist").invoke("show");

  // cy.xpath(rotaEscolhida.destinoXpath).click({ force: true });
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });

  // Retorna o objeto sorteado para o teste caso precise
  // return cy.wrap(rotaEscolhida);
});

Cypress.Commands.add("selecionarTopRotaODPHoraMarcada", () => {
  const topRotas = [
    {
      origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
      destino: "São Paulo - Rodoviária Tietê (SP)",
      destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    },
    {
      origem: "São Paulo - Rodoviária Tietê (SP)",
      origemXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
      destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    },
    // {
    //   origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
    //   origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    //   destino: "Belo Horizonte - Terminal Rodoviário (MG)",
    //   destinoXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
    // },
    // {
    //   origem: "Belo Horizonte - Terminal Rodoviário (MG)",
    //   origemXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
    //   destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
    //   destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    // },
    // {
    //   origem: "Florianópolis - Rodoviária Rita Maria (SC)",
    //   origemXpath: '//*[@id="Florianópolis---Rodoviária-Rita-Maria-(SC)"]/p[1]',
    //   destino: "São Paulo - Rodoviária Tietê (SP)",
    //   destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    // },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click().type(rotaEscolhida.origem, { delay: 100 });

  cy.xpath(rotaEscolhida.origemXpath).click();

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 150 });

  // cy.xpath(rotaEscolhida.destinoXpath).eq(1).click();
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });
  // Retorna o objeto sorteado para o teste caso precise
  // return cy.wrap(rotaEscolhida);
});

Cypress.Commands.add("selecionarTopRotaODP", () => {
  const topRotas = [
    {
      origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
      destino: "São Paulo - Rodoviária Tietê (SP)",
      destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    },
    // {
    //   origem: "São Paulo - Rodoviária Tietê (SP)",
    //   origemXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    //   destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
    //   destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    // },
    {
      origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
      destino: "Belo Horizonte - Terminal Rodoviário (MG)",
      destinoXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
    },
    {
      origem: "Belo Horizonte - Terminal Rodoviário (MG)",
      origemXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
      destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    },
    // {
    //   origem: "Florianópolis - Rodoviária Rita Maria (SC)",
    //   origemXpath: '//*[@id="Florianópolis---Rodoviária-Rita-Maria-(SC)"]/p[1]',
    //   destino: "São Paulo - Rodoviária Tietê (SP)",
    //   destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    // },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click().type(rotaEscolhida.origem, { delay: 100 });

  cy.xpath(rotaEscolhida.origemXpath).click();

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 150 });

  // cy.xpath(rotaEscolhida.destinoXpath).eq(1).click();
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });
  // Retorna o objeto sorteado para o teste caso precise
  // return cy.wrap(rotaEscolhida);
});

Cypress.Commands.add("selecionarTopRotaWemobiExp", () => {
  cy.wait(1000); // Pequena pausa para garantir que a página carregou corretamente
  const topRotas = [
    {
      origem: "Rio De Janeiro - Todos (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro---Todos-(RJ)"]/p[1]',
      destino: "São Paulo - Todos (SP)",
      destinoXpath: '//*[@id="São-Paulo---Todos-(SP)"]/p[1]',
    },
    {
      origem: "São Paulo - Todos (SP)",
      origemXpath: '//*[@id="São-Paulo---Todos-(SP)"]/p[1]',
      destino: "Rio De Janeiro - Todos (RJ)",
      destinoXpath: '//*[@id="Rio-de-Janeiro---Todos-(RJ)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click().type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click().type(rotaEscolhida.destino, { delay: 100 }).should("exist").invoke("show");

  // cy.xpath(rotaEscolhida.destinoXpath).click({ force: true });
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).should("be.visible").click({ force: true });
    } else {
      cy.wrap($elementos).should("be.visible").click({ force: true });
    }
  });
  // Retorna o objeto sorteado para o teste caso precise
  // return cy.wrap(rotaEscolhida);
});

Cypress.Commands.add("selecionarTopRotaWemobi", () => {
  cy.wait(1000); // Pequena pausa para garantir que a página carregou corretamente
  const topRotas = [
    // {
    //   origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
    //   origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    //   destino: "São Paulo - Rodoviária Tietê (SP)",
    //   destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    // },
    // {
    //   origem: "São Paulo - Rodoviária Tietê (SP)",
    //   origemXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    //   destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
    //   destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    // },
    {
      origem: "São Paulo - Rodoviária Tietê (SP)",
      origemXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
      destino: "Belo Horizonte - Terminal Rodoviário (MG)",
      destinoXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
    },
    {
      origem: "Belo Horizonte - Terminal Rodoviário (MG)",
      origemXpath: '//*[@id="Belo-Horizonte---Terminal-Rodoviário-(MG)"]/p[1]',
      destino: "São Paulo - Rodoviária Tietê (SP)",
      destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    },
    {
      origem: "São Paulo - Rodoviária Barra Funda (SP)",
      origemXpath: '//*[@id="São-Paulo---Rodoviária-Barra-Funda-(SP)"]/p[1]',
      destino: "Maringa (PR)",
      destinoXpath: '//*[@id="Maringa-(PR)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click({ force: true }).type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });

  // Retorna o objeto sorteado para o teste caso precise
  // return cy.wrap(rotaEscolhida);
});

Cypress.Commands.add("selecionarTopRotasGiro", () => {
  cy.wait(1000);
  const topRotas = [
    {
      origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
      destino: "São Paulo - Rodoviária Tietê (SP)",
      destinoXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
    },
    {
      origem: "São Paulo - Rodoviária Tietê (SP)",
      origemXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
      destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    },
    {
      origem: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      origemXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
      destino: "Campos Dos Goytacazes - Shopping Estrada (RJ)",
      destinoXpath: '//*[@id="Campos-Dos-Goytacazes---Shopping-Estrada-(RJ)"]/p[1]',
    },
    {
      origem: "Campos Dos Goytacazes - Shopping Estrada (RJ)",
      origemXpath: '//*[@id="Campos-Dos-Goytacazes---Shopping-Estrada-(RJ)"]/p[1]',
      destino: "Rio De Janeiro - Rodoviária Novo Rio (RJ)",
      destinoXpath: '//*[@id="Rio-De-Janeiro---Rodoviária-Novo-Rio-(RJ)"]/p[1]',
    },
    {
      origem: "São Paulo - Rodoviária Tietê (SP)",
      origemXpath: '//*[@id="São-Paulo---Rodoviária-Tietê-(SP)"]/p[1]',
      destino: "Ribeirão Preto - Terminal Rodoviário (SP)",
      destinoXpath: '//*[@id="Ribeirão-Preto---Terminal-Rodoviário-(SP)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click({ force: true }).type(rotaEscolhida.origem, { delay: 100 });

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 100 });
  // cy.xpath(rotaEscolhida.destinoXpath).eq(1).click();

  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });

  // Retorna o objeto sorteado para o teste caso precise
  // return cy.wrap(rotaEscolhida);
});

Cypress.Commands.add("selecionarTopRotas1001", () => {
  cy.wait(1000);
  const topRotas = [
    {
      origem: "Rio de Janeiro (Novo Rio) (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
      destino: "Campos dos Goy. (S.Estrada) (RJ)",
      destinoXpath: '//*[@id="Campos-dos-Goy.-(S.Estrada)-(RJ)"]/p[1]',
    },
    {
      origem: "Campos dos Goy. (S.Estrada) (RJ)",
      origemXpath: '//*[@id="Campos-dos-Goy.-(S.Estrada)-(RJ)"]/p[1]',
      destino: "Rio de Janeiro (Novo Rio) (RJ)",
      destinoXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
    },
    {
      origem: "Rio de Janeiro (Novo Rio) (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
      destino: "Macaé (RJ)",
      destinoXpath: '//*[@id="Macaé-(RJ)"]/p[1]',
    },
    {
      origem: "Macaé (RJ)",
      origemXpath: '//*[@id="Macaé-(RJ)"]/p[1]',
      destino: "Rio de Janeiro (Novo Rio) (RJ)",
      destinoXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
    },
    {
      origem: "Rio de Janeiro (Novo Rio) (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
      destino: "São Paulo (Rod. Tietê) (SP)",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click({ force: true }).type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });
});

Cypress.Commands.add("selecionarTopRotasExpressoSul", () => {
  cy.wait(1000);
  const topRotas = [
    {
      origem: "Rio de Janeiro (Novo Rio) (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
      destino: "Campos dos Goy. (S.Estrada) (RJ)",
      destinoXpath: '//*[@id="Campos-dos-Goy.-(S.Estrada)-(RJ)"]/p[1]',
    },
    {
      origem: "Campos dos Goy. (S.Estrada) (RJ)",
      origemXpath: '//*[@id="Campos-dos-Goy.-(S.Estrada)-(RJ)"]/p[1]',
      destino: "Rio de Janeiro (Novo Rio) (RJ)",
      destinoXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
    },
    {
      origem: "Rio de Janeiro (Novo Rio) (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
      destino: "Macaé (RJ)",
      destinoXpath: '//*[@id="Macaé-(RJ)"]/p[1]',
    },
    {
      origem: "Macaé (RJ)",
      origemXpath: '//*[@id="Macaé-(RJ)"]/p[1]',
      destino: "Rio de Janeiro (Novo Rio) (RJ)",
      destinoXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
    },
    {
      origem: "Rio de Janeiro (Novo Rio) (RJ)",
      origemXpath: '//*[@id="Rio-de-Janeiro-(Novo-Rio)-(RJ)"]/p[1]',
      destino: "São Paulo (Rod. Tietê) (SP)",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click({ force: true }).type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 100 }).should("exist").invoke("show");

  // cy.xpath(rotaEscolhida.destinoXpath).eq(0).click({ force: true });
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });
});

Cypress.Commands.add("selecionarTopRotasCatarinense", () => {
  cy.wait(1000);
  const topRotas = [
    {
      origem: "Florianópolis (SC)",
      origemXpath: '//*[@id="Florianópolis-(SC)"]/p[1]',
      destino: "São Paulo (Rod. Tietê) (SP)",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    },
    {
      origem: "São Paulo (Rod. Tietê) (SP)",
      origemXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
      destino: "Florianópolis (SC)",
      destinoXpath: '//*[@id="Florianópolis-(SC)"]/p[1]',
    },
    {
      origem: "Foz do Iguaçu (PR)",
      origemXpath: '//*[@id="Foz-do-Iguaçu-(PR)"]/p[1]',
      destino: "Curitiba (PR)",
      destinoXpath: '//*[@id="Curitiba-(PR)"]/p[1]',
    },
    {
      origem: "Curitiba (PR)",
      origemXpath: '//*[@id="Curitiba-(PR)"]/p[1]',
      destino: "Foz do Iguaçu (PR)",
      destinoXpath: '//*[@id="Foz-do-Iguaçu-(PR)"]/p[1]',
    },
    {
      origem: "Florianópolis (SC)",
      origemXpath: '//*[@id="Florianópolis-(SC)"]/p[1]',
      destino: "Curitiba (PR)",
      destinoXpath: '//*[@id="Curitiba-(PR)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click({ force: true }).type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 200 }).should("exist").invoke("show");

  // Tratamento dinâmico: evita quebras de índice escolhendo com segurança se houver 1 ou mais elementos
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });
});

Cypress.Commands.add("selecionarTopRotasRapidoRibeirao", () => {
  cy.wait(1000);
  const topRotas = [
    // {
    //   origem: " São Paulo (Rod. Tietê) (SP) ",
    //   origemXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    //   destino: " Ribeirão Preto (SP) ",
    //   destinoXpath: '//*[@id="Ribeirão-Preto-(SP)"]/p[1]',
    // },
    // {
    //   origem: " Ribeirão Preto (SP) ",
    //   origemXpath: '//*[@id="Ribeirão-Preto-(SP)"]/p[1]',
    //   destino: " São Paulo (Rod. Tietê) (SP) ",
    //   destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    // },
    {
      origem: " Ribeirão Preto (Mini Rodoviária) (SP) ",
      origemXpath: '//*[@id="Ribeirão-Preto-(Mini-Rodoviária)-(SP)"]/p[1]',
      destino: " São Paulo (Rod. Tietê) (SP) ",
      destinoXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
    },
    {
      origem: " São Paulo (Rod. Tietê) (SP) ",
      origemXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
      destino: " Ribeirão Preto (Mini Rodoviária) (SP) ",
      destinoXpath: '//*[@id="Ribeirão-Preto-(Mini-Rodoviária)-(SP)"]/p[1]',
    },
    {
      origem: " São Paulo (Rod. Tietê) (SP) ",
      origemXpath: '//*[@id="São-Paulo-(Rod.-Tietê)-(SP)"]/p[1]',
      destino: "Sertãozinho (SP)",
      destinoXpath: '//*[@id="Sertãozinho-(SP)"]/p[1]',
    },
  ];

  const indiceSorteado = Cypress._.random(0, topRotas.length - 1);
  const rotaEscolhida = topRotas[indiceSorteado];

  cy.log(`🎲 **Rota Sorteada:** ${rotaEscolhida.origem} -> ${rotaEscolhida.destino}`);

  cy.get("#input-departure").click({ force: true }).type(rotaEscolhida.origem, { delay: 100 }).should("exist").invoke("show");

  cy.xpath(rotaEscolhida.origemXpath).click({ force: true });

  cy.get("#input-destination").click({ force: true }).type(rotaEscolhida.destino, { delay: 200 }).should("exist").invoke("show");

  // Tratamento dinâmico: evita quebras de índice escolhendo com segurança se houver 1 ou mais elementos
  cy.xpath(rotaEscolhida.destinoXpath).then(($elementos) => {
    if ($elementos.length > 1) {
      cy.wrap($elementos).eq(1).click({ force: true });
    } else {
      cy.wrap($elementos).click({ force: true });
    }
  });
});

// Preenche um campo sem simular teclado. Evita o erro
// "Cannot read properties of undefined (reading 'KeyboardEvent')", que acontece
// quando o site recria o <input> enquanto o Cypress digita letra por letra.
Cypress.Commands.add("preencherCampo", (seletor, texto) => {
  cy.get(seletor, { timeout: 30000 })
    .should("be.visible")
    .and("not.be.disabled")
    .then(($el) => {
      const el = $el[0];
      const win = el.ownerDocument.defaultView;
      const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set;
      el.focus();
      setter.call(el, texto);
      el.dispatchEvent(new win.Event("input", { bubbles: true }));
      el.dispatchEvent(new win.Event("change", { bubbles: true }));
    });
  cy.get(seletor).should("have.value", texto);
});
