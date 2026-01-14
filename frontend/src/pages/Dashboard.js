import { useState, useEffect } from "react";
import { Plus, TrendingUp, DollarSign, ShoppingCart, Package } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import NovaVendaDialog from "@/components/NovaVendaDialog";
import FuncionariosDialog from "@/components/FuncionariosDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#0F172A', '#FACC15', '#3B82F6', '#10B981', '#F97316'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [salesByEmployee, setSalesByEmployee] = useState([]);
  const [showNovaVenda, setShowNovaVenda] = useState(false);
  const [showFuncionarios, setShowFuncionarios] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, salesRes, empSalesRes] = await Promise.all([
        axios.get(`${API}/vendas/stats/resumo`),
        axios.get(`${API}/vendas`),
        axios.get(`${API}/vendas/grafico/funcionarios`)
      ]);
      
      setStats(statsRes.data);
      setRecentSales(salesRes.data.slice(-10).reverse());
      setSalesByEmployee(empSalesRes.data);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
      toast.error("Erro ao carregar dados do dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const statCards = [
    {
      title: "Total de Vendas",
      value: stats?.total_vendas || 0,
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: "Receita Total",
      value: formatCurrency(stats?.receita_total),
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      title: "Lucro Total",
      value: formatCurrency(stats?.lucro_total),
      icon: TrendingUp,
      color: "text-yellow-600",
      bg: "bg-yellow-50"
    },
    {
      title: "Ticket Médio",
      value: formatCurrency(stats?.ticket_medio),
      icon: Package,
      color: "text-purple-600",
      bg: "bg-purple-50"
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-600 mt-2">Visão geral das vendas da Santos Móveis</p>
        </div>
        <div className="flex gap-3">
          <Button
            data-testid="btn-funcionarios"
            onClick={() => setShowFuncionarios(true)}
            variant="outline"
            className="shadow-sm hover:shadow-md transition-shadow"
          >
            <Plus className="w-4 h-4 mr-2" />
            Funcionários
          </Button>
          <Button
            data-testid="btn-nova-venda"
            onClick={() => setShowNovaVenda(true)}
            className="bg-yellow-400 text-slate-900 hover:bg-yellow-500 shadow-sm hover:shadow-md transition-all font-bold"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Venda
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow" data-testid={`stat-card-${index}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600 mb-1">{card.title}</p>
                    <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                  </div>
                  <div className={`${card.bg} ${card.color} p-3 rounded-lg`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm" data-testid="chart-vendas-funcionarios">
          <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-lg font-semibold text-slate-900">Vendas por Funcionário</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesByEmployee}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="funcionario_nome" stroke="#64748B" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748B" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Bar dataKey="total_vendas" fill="#FACC15" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm" data-testid="chart-lucro-funcionarios">
          <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-lg font-semibold text-slate-900">Lucro por Funcionário</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={salesByEmployee}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.funcionario_nome}: ${formatCurrency(entry.total_lucro)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="total_lucro"
                >
                  {salesByEmployee.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: '#FFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sales Table */}
      <Card className="border-slate-200 shadow-sm" data-testid="recent-sales-table">
        <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-lg font-semibold text-slate-900">Vendas Recentes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 text-slate-700 text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-4 text-left font-semibold">Data</th>
                  <th className="p-4 text-left font-semibold">Produto</th>
                  <th className="p-4 text-left font-semibold">Cliente</th>
                  <th className="p-4 text-right font-semibold">Valor</th>
                  <th className="p-4 text-right font-semibold">Lucro</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-slate-500">
                      Nenhuma venda registrada ainda
                    </td>
                  </tr>
                ) : (
                  recentSales.map((sale) => {
                    const lucro = sale.valor_venda - sale.valor_custo;
                    return (
                      <tr key={sale.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`sale-row-${sale.id}`}>
                        <td className="p-4 text-sm text-slate-600">{sale.data}</td>
                        <td className="p-4 text-sm font-medium text-slate-900">{sale.produto}</td>
                        <td className="p-4 text-sm text-slate-600">{sale.endereco_cliente}</td>
                        <td className="p-4 text-sm text-right font-mono text-slate-900">{formatCurrency(sale.valor_venda)}</td>
                        <td className="p-4 text-sm text-right font-mono text-green-600 font-semibold">{formatCurrency(lucro)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <NovaVendaDialog
        open={showNovaVenda}
        onOpenChange={setShowNovaVenda}
        onSuccess={fetchData}
      />
      <FuncionariosDialog
        open={showFuncionarios}
        onOpenChange={setShowFuncionarios}
        onSuccess={fetchData}
      />
    </div>
  );
}