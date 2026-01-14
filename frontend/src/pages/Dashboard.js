import { useState, useEffect } from "react";
import { Plus, TrendingUp, DollarSign, ShoppingCart, Package, Trash2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import NovaVendaDialog from "@/components/NovaVendaDialog";
import FuncionariosDialog from "@/components/FuncionariosDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [showNovaVenda, setShowNovaVenda] = useState(false);
  const [showFuncionarios, setShowFuncionarios] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, salesRes] = await Promise.all([
        axios.get(`${API}/vendas/stats/resumo`),
        axios.get(`${API}/vendas`)
      ]);
      
      setStats(statsRes.data);
      setRecentSales(salesRes.data.slice(-10).reverse());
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

  const handleDeleteSale = async () => {
    if (!saleToDelete) return;

    try {
      await axios.delete(`${API}/vendas/${saleToDelete.id}`);
      toast.success("Venda deletada com sucesso!");
      setSaleToDelete(null);
      fetchData();
    } catch (error) {
      console.error("Erro ao deletar venda:", error);
      toast.error("Erro ao deletar venda");
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const statCards = [
    {
      title: "Valor de Custo",
      value: formatCurrency(stats?.custo_total),
      icon: Package,
      color: "text-orange-600",
      bg: "bg-orange-50"
    },
    {
      title: "Venda Total",
      value: formatCurrency(stats?.receita_total),
      icon: DollarSign,
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      title: "Lucro",
      value: formatCurrency(stats?.lucro_total),
      icon: TrendingUp,
      color: "text-yellow-600",
      bg: "bg-yellow-50"
    },
    {
      title: "Total de Vendas",
      value: stats?.total_vendas || 0,
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-50"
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
                  <th className="p-4 text-center font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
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
                        <td className="p-4 text-center">
                          <Button
                            data-testid={`btn-delete-recent-${sale.id}`}
                            variant="ghost"
                            size="sm"
                            onClick={() => setSaleToDelete(sale)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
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

      <AlertDialog open={!!saleToDelete} onOpenChange={() => setSaleToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a venda do produto "{saleToDelete?.produto}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-cancel-delete-recent">Cancelar</AlertDialogCancel>
            <AlertDialogAction data-testid="btn-confirm-delete-recent" onClick={handleDeleteSale} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}