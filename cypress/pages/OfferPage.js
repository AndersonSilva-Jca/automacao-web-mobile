import loc from "../support/locators";

class OfferPage {
  //------------------ UTP ------------------
  selecionarPassagemIda() {
    // cy.selecionarPassagemAleatoriaTeste({ timeout: 90000 });
    cy.selecionarPassagemAleatoria1({ timeout: 90000 });
  }

  selecionarPassagemIdaExpressoSul() {
    cy.selecionarPassagemAleatoriaExpressoSul({ timeout: 90000 });
  }

  selecionarPassagemIdaRR() {
    cy.selecionarPassagemAleatoriaRR({ timeout: 90000 });
  }

  //------------------ OUTLET DE HOTÉIS ------------------
  odhSelecionarHospedagem() {
    cy.contains(loc.ODH_ASSERT_RESULT_HOSPEDAGENS).should("be.visible");
  }

  //------------------ OUTLET DE PASSAGENS ------------------
  odpSelecionarPassagemIda() {
    cy.selecionarPassagemAleatoriaODP({ timeout: 90000 });
  }

  //------------------ CLUBE GIRO ------------------
  giroSelecionarPassagemIda() {
    cy.selecionarPassagemAleatoria1({ timeout: 90000 });
  }

  //------------------ WEMOBI ------------------
  wemobiSelecionarPassagemIda() {
    cy.selecionarPassagemAleatoria1({ timeout: 90000 });
  }

  passagemExperienciaWemobi() {
    cy.get('[alt="loader"]').should("not.exist");
    cy.wait(5000);
    cy.selecionarPassagemAleatoria1();
    // cy.selecionarPassagemExperienciaWemobi();
  }

  passagemSemExperienciaWemobi() {
    cy.get('[alt="loader"]').should("not.exist");
    cy.wait(5000);
    // cy.selecionarPassagemAleatoria1();
    cy.selecionarPassagemSemExperienciaWemobi();
  }
}

export default new OfferPage();
