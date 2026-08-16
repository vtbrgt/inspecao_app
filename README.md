# Sobre o projeto

Esse projeto foi desenvolvido como parte do desafio técnico proposto para vaga de desenvolvedor na empresa Ammarhes - Ximed. O desafio consistia na construção de uma aplicação mobile para realizar inspeções técnicas relacionadas a segurança do trabalho, sendo possível no fim da inspeção a geração de um relatório que pode ser compartilhado em HTML ou PDF. 

## Deploy

O deploy da API foi feito no Vercel e pode ser acessado na seguinte [URL](https://inspecao-app.vercel.app/).
Pela API estar hospedada num serviço gratuito talvez nos primeiros minutos haja algum erro. Favor tentar novamente.

## Como executar

1. Instale as dependências

   ```bash
   npm install
   ```

2. Inicie o servidor

   ```bash
   npm expo start
   ```

### Apontando para a API

Por padrão o app detecta sozinho o IP da máquina rodando o Metro (via
`Constants.expoConfig.hostUri`) e assume a API na porta `3000` dessa mesma máquina, na maioria dos casos (celular e computador na mesma Wi-Fi) não precisa configurar nada. Se precisar apontar para outro lugar, copie `.env.example` para `.env` e defina `EXPO_PUBLIC_API_URL` com a URL completa do backend.
