# Santos Móveis - Sistema de Gestão de Vendas

Dashboard completo para controle de vendas de móveis com gestão de funcionários, relatórios e gráficos interativos.

## 🎯 Funcionalidades

### 📊 Dashboard Principal
- **Cards de Estatísticas**: Total de Vendas, Receita Total, Lucro Total e Ticket Médio
- **Gráficos Interativos**: Vendas por Funcionário e Lucro por Funcionário
- **Vendas Recentes**: Tabela com as últimas vendas registradas
- **Design Responsivo**: Otimizado para desktop e mobile

### 💰 Gestão de Vendas
- **Nova Venda**: Formulário completo com todos os campos necessários
  - Data da Venda
  - Produto
  - Valor de Custo (formatação automática em R$)
  - Valor de Venda (formatação automática em R$)
  - Endereço do Cliente
  - Data e Horário de Entrega (completo)
  - Distribuição Manual de Lucro por Funcionário
- **Histórico Completo**: Busca e visualização de todas as vendas
- **Exclusão de Vendas**: Remover vendas com confirmação

### 👥 Gestão de Funcionários
- **Adicionar Funcionários**: Cadastro rápido e fácil
- **Listar Funcionários**: Visualização de todos os funcionários ativos
- **Excluir Funcionários**: Remover funcionários com confirmação
- **Distribuição de Lucro**: Atribuir lucro manual para cada funcionário em cada venda

### 📈 Gráficos e Relatórios
- **Filtros Avançados**:
  - Período: Diário, Semanal, Mensal, Anual
  - Data Início e Data Fim personalizáveis
- **Tipos de Gráficos**:
  - Vendas por Período (Barras)
  - Receita vs Custo (Linhas)
  - Evolução do Lucro (Área)
  - Comparativo de Performance (Barras múltiplas)
  - Tendência de Vendas (Linha)
- **Segunda Seção de Análise**: Análise Mensal Detalhada com gráficos complementares

## 🎨 Design

### Paleta de Cores
- **Azul Escuro**: `#0F172A` (Slate 900) - Sidebar, headings, textos principais
- **Amarelo Vibrante**: `#FACC15` (Yellow 400) - CTAs, destaques, botões principais
- **Backgrounds**: `#F8FAFC` (fundo), `#FFFFFF` (cards)

### Tipografia
- **Headings**: Manrope (bold/black)
- **Body**: Inter (regular/medium)
- **Valores Monetários**: JetBrains Mono

### Componentes
- **Sidebar**: Menu lateral fixo com navegação clara
- **Cards**: Design moderno com sombras sutis
- **Botões**: Efeitos hover e transições suaves
- **Inputs**: Formatação automática para valores monetários
- **Gráficos**: Recharts com cores da identidade visual

## 🚀 Tecnologias Utilizadas

### Backend
- **FastAPI**: Framework Python para API REST
- **MongoDB**: Banco de dados NoSQL
- **Motor**: Driver assíncrono para MongoDB
- **Pydantic**: Validação de dados

### Frontend
- **React**: Biblioteca JavaScript para UI
- **React Router**: Navegação entre páginas
- **Tailwind CSS**: Framework CSS utility-first
- **Shadcn/UI**: Componentes UI acessíveis
- **Recharts**: Biblioteca de gráficos
- **React Number Format**: Formatação automática de valores
- **date-fns**: Manipulação de datas
- **Axios**: Cliente HTTP
- **Sonner**: Sistema de notificações (toasts)
- **Lucide React**: Ícones

## 📂 Estrutura do Projeto

```
/app
├── backend/
│   ├── server.py          # API FastAPI com todos os endpoints
│   ├── .env              # Variáveis de ambiente
│   └── requirements.txt  # Dependências Python
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.js              # Layout principal
│   │   │   ├── Sidebar.js             # Menu lateral
│   │   │   ├── NovaVendaDialog.js     # Dialog de nova venda
│   │   │   ├── FuncionariosDialog.js  # Dialog de funcionários
│   │   │   └── ui/                    # Componentes Shadcn
│   │   ├── pages/
│   │   │   ├── Dashboard.js           # Página principal
│   │   │   ├── Historico.js           # Histórico de vendas
│   │   │   └── Graficos.js            # Gráficos e filtros
│   │   ├── App.js        # Configuração de rotas
│   │   ├── App.css       # Estilos globais
│   │   └── index.css     # Estilos Tailwind
│   ├── package.json      # Dependências Node.js
│   └── .env             # Variáveis de ambiente
│
└── design_guidelines.json # Diretrizes de design
```

## 🔧 Configuração

### Backend
```bash
cd /app/backend
pip install -r requirements.txt
```

### Frontend
```bash
cd /app/frontend
yarn install
```

## 🌐 API Endpoints

### Vendas
- `POST /api/vendas` - Criar nova venda
- `GET /api/vendas` - Listar todas as vendas
- `GET /api/vendas/{id}` - Buscar venda específica
- `DELETE /api/vendas/{id}` - Deletar venda
- `GET /api/vendas/stats/resumo` - Estatísticas gerais
- `GET /api/vendas/grafico/periodo` - Dados para gráficos por período
- `GET /api/vendas/grafico/funcionarios` - Vendas agrupadas por funcionário

### Funcionários
- `POST /api/funcionarios` - Criar funcionário
- `GET /api/funcionarios` - Listar funcionários
- `DELETE /api/funcionarios/{id}` - Deletar funcionário

## 💡 Recursos Especiais

### Formatação Automática
- **Valores Monetários**: Quando você digita "1500", o sistema automaticamente formata para "R$ 1.500,00"
- **Data/Hora**: Campos de data e hora separados que se combinam automaticamente

### Distribuição de Lucro
- Para cada venda, você pode distribuir o lucro manualmente entre os funcionários
- Cada funcionário pode ter um valor diferente de lucro
- O sistema calcula automaticamente os totais por funcionário

### Filtros Inteligentes
- Filtre vendas por período (dia/semana/mês/ano)
- Defina intervalos de data personalizados
- Busque vendas por produto, cliente ou data

## 📱 Responsividade

O sistema foi desenvolvido para funcionar perfeitamente em:
- **Desktop**: Layout completo com sidebar e múltiplas colunas
- **Tablet**: Adaptação automática de grid
- **Mobile**: Menu colapsável e visualização otimizada

## 🎯 Próximas Melhorias Sugeridas

1. **Exportação de Relatórios**: Gerar PDF ou Excel dos relatórios
2. **Notificações**: Alertas de entregas próximas
3. **Fotos de Produtos**: Upload de imagens dos móveis
4. **Clientes Recorrentes**: Base de dados de clientes
5. **Metas de Vendas**: Definir e acompanhar metas mensais

## 📞 Suporte

Sistema desenvolvido para Santos Móveis
Versão: 1.0
