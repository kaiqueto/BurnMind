import { expect, Page } from '@playwright/test';

export const SENHA_TESTE = 'senha-segura-1';

/** Cria uma conta nova (o storage do Playwright começa vazio a cada teste) e termina em /boas-vindas. */
export async function criarContaEEntrar(page: Page): Promise<void> {
  await page.goto('/cadastro');
  await page.getByLabel('Nome', { exact: true }).fill('Maria Silva');
  await page.getByLabel('E-mail').fill('maria@exemplo.com');
  await page.getByLabel('Senha', { exact: true }).fill(SENHA_TESTE);
  await page.getByRole('checkbox', { name: /Li a/ }).check();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page).toHaveURL(/\/boas-vindas$/);
}

/** Conta nova + consentimento dado (libera o questionário e o restante do app). */
export async function entrarComConsentimento(page: Page): Promise<void> {
  await criarContaEEntrar(page);
  await page.getByRole('checkbox', { name: /Entendo os limites/ }).check();
  await page.getByRole('button', { name: /Começar/ }).click();
  await expect(page).toHaveURL(/\/formulario\/exaustao$/);
}
