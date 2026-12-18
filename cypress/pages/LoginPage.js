import loc from "../support/locators";

class LoginPage {
  //------------------ UTP ------------------
  abrirModalLogin() {
    cy.get(loc.HEADER_BOTAO_LOGIN).click();
  }

  preencherUsuarioCometa() {
    cy.env(["login"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login);
    });
  }

  PreencherSenhaCometa() {
    cy.env(["senha"]).then((env) => {
      cy.preencherCampo(loc.SENHA, env.senha);
    });
  }
  preencherUsuario1001() {
    cy.env(["login4"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login4);
    });
  }

  PreencherSenha1001() {
    cy.env(["senha4"]).then((env) => {
      cy.preencherCampo(loc.SENHA, env.senha4);
    });
  }
  preencherUsuarioExpSul() {
    cy.env(["login"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login);
    });
  }

  PreencherSenhaExpSul() {
    cy.env(["senha"]).then((env) => {
      cy.preencherCampo(loc.SENHA, env.senha);
    });
  }
  preencherUsuarioRR() {
    cy.env(["login2"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login2);
    });
  }

  PreencherSenhaRR() {
    cy.env(["senha2"]).then((env) => {
      cy.preencherCampo(loc.SENHA, env.senha2);
    });
  }
  preencherUsuarioCatarinense() {
    cy.env(["login2"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login2);
    });
  }

  PreencherSenhaCatarinense() {
    cy.env(["senha2"]).then((env) => {
      cy.preencherCampo(loc.SENHA, env.senha2);
    });
  }

  confirmarLogin() {
    cy.get(loc.BOTAO_LOGIN).click({ force: true });
  }

  logadoComSucesso() {
    cy.get(loc.MENSAGEM_LOGADO).should("contain", "Olá");
  }

  //------------------ OUTLET DE PASSANGENS ------------------
  odpModalLogin() {
    cy.get(loc.ODP_BOTAO_LOGIN).click();
  }

  odpPreencherUsuario() {
    cy.env(["login"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login);
    });
  }

  odpPreencherSenha() {
    cy.env(["senha"]).then((env) => {
      // cy.get(loc.SENHA).type("151681651681", { log: false });
      cy.get(loc.SENHA).type(env.senha, { log: false });
    });
  }

  odpConfirmarLogin() {
    cy.get(loc.ODP_BOTAO_LOGAR).click();
  }

  odpLogadoComSucesso() {
    cy.get(loc.MENSAGEM_LOGADO).should("contain", "Olá");
  }

  //------------------ CLUBE GIRO ------------------

  giroModalLogin() {
    cy.wait(2000);
    cy.get(".logged-out-section > .btn-giro--subtle").should("be.visible").click();
  }

  giroAssertAcesse() {
    cy.get(loc.ACESSE_GIRO).should("contain", "Acesse o Giro");
  }

  giroPreencherUsuario() {
    cy.env(["login"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login);
    });
  }

  giroPreencherSenha() {
    cy.env(["senha1"]).then((env) => {
      cy.get(loc.SENHA).type(env.senha1, { log: false });
    });
  }

  giroConfirmarLogin() {
    cy.get(loc.GIRO_BOTAO_ENTRAR).click();
  }

  preencher2FA() {
    cy.wait(2000);
    cy.get("body").then(($body) => {
      const temModal2FA = $body.find(loc.GIRO_INPUT_VISIBLE).length > 0;
      if (temModal2FA) {
        cy.log("🔐 Modal 2FA detectado e visível – buscando código no e-mail...");
        cy.wait(5000);
        cy.task("buscarCodigo2FAGmail").then((codigo2FA) => {
          expect(codigo2FA).to.not.be.null;
          cy.preencherCampo(loc.GIRO_INPUT_2FA, codigo2FA);
          cy.get(loc.GIRO_BOTAO_MODAL_2FA).should("not.be.disabled").click();
        });
      } else {
        cy.log("✅ Login direto – Modal 2FA está oculto (display: none).");
      }
    });
    cy.fecharModalGiro();
  }

  giroLogadoComSucesso() {
    cy.get(loc.MENSAGEM_LOGADO).should("be.visible");
  }

  //------------------ WEMOBI ------------------

  wemobiModalLogin() {
    cy.get(loc.WEMOBI_BOTAO_LOGIN).click();
  }

  wemobiPreencherUsuario() {
    cy.env(["login4"]).then((env) => {
      cy.preencherCampo(loc.USUARIO, env.login4);
    });
  }

  wemobiPreencherSenha() {
    cy.env(["senha4"]).then((env) => {
      cy.get(loc.SENHA).type(env.senha4, { log: false });
    });
  }

  wemobiConfirmarLogin() {
    cy.get(loc.WEMOBI_BOTAO_ENTRAR).click();
  }

  wemobiLogadoComSucesso() {
    cy.get(loc.MENSAGEM_LOGADO).should("contain", "Olá");
  }
}
export default new LoginPage();
