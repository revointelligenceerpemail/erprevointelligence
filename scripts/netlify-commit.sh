#!/bin/bash
# Sai imediatamente se um comando falhar.
set -e

# --- INÍCIO DA CONFIGURAÇÃO DO USUÁRIO ---
# Substitua com suas informações.
GIT_USER_NAME="Seu Nome de Usuário no GitHub"
GIT_USER_EMAIL="seu-email-cadastrado-no-github@example.com"
# Você pode encontrar isso na página principal do seu repositório, no botão "Code".
# Exemplo: github.com/seu-usuario/seu-repositorio.git
GIT_REPO_URL="github.com/seu-usuario/seu-repositorio.git"
# O nome da sua branch principal (geralmente "main" ou "master").
BRANCH_NAME="main"
# --- FIM DA CONFIGURAÇÃO ---

# 1. Verifica se o token do GitHub está disponível.
if [ -z "$GITHUB_TOKEN" ]; then
  echo "Aviso: A variável de ambiente GITHUB_TOKEN não está configurada no Netlify."
  echo "O build continuará, mas o commit automático será ignorado."
  exit 0
fi

echo "Iniciando processo de commit automático..."
# 2. Configura o Git com suas credenciais.
git config --global user.name "$GIT_USER_NAME"
git config --global user.email "$GIT_USER_EMAIL"

# 3. Adiciona todas as alterações (arquivos gerados pelo Dualite).
git add .

# 4. Verifica se há algo para commitar. Se não houver, o script para.
if git diff-index --quiet HEAD; then
  echo "Nenhuma alteração para commitar. Encerrando o script."
  exit 0
fi

# 5. Cria a mensagem de commit com a data atual.
COMMIT_MESSAGE="chore(deploy): Commit automático do build do Netlify em $(date)"
git commit -m "$COMMIT_MESSAGE"

# 6. Faz o push para o repositório remoto usando o token para autenticação.
REMOTE_URL="https://x-access-token:${GITHUB_TOKEN}@${GIT_REPO_URL}"
git push "$REMOTE_URL" HEAD:$BRANCH_NAME

echo "Commit realizado e enviado para o GitHub com sucesso!"
