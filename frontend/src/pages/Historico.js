import { useState, useEffect } from "react";
import { Search, Trash2 } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export default function Historico() {
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [saleToDelete, setSaleToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/vendas`);
      setSales(response.data.reverse());
      setFilteredSales(response.data);
    } catch (error) {
      console.error("Erro ao buscar vendas:", error);
      toast.error("Erro ao carregar histórico de vendas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  useEffect(() => {
    if (!searchTerm) {
      setFilteredSales(sales);
      return;
    }

    const filtered = sales.filter(
      (sale) =>
        sale.produto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.endereco_cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.data.includes(searchTerm)
    );
    setFilteredSales(filtered);
  }, [searchTerm, sales]);

  const handleDelete = async () => {
    if (!saleToDelete) return;

    try {
      await axios.delete(`${API}/vendas/${saleToDelete.id}`);
      toast.success("Venda deletada com sucesso!");
      setSaleToDelete(null);
      fetchSales();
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
      <div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Histórico de Vendas</h1>
        <p className="text-slate-600 mt-2">Busque e gerencie todas as vendas registradas</p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <Input
                data-testid="search-input"
                placeholder="Buscar por produto, cliente ou data..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 text-slate-700 text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-4 text-left font-semibold">Data Venda</th>
                  <th className="p-4 text-left font-semibold">Produto</th>
                  <th className="p-4 text-left font-semibold">Cliente</th>
                  <th className="p-4 text-left font-semibold">Entrega</th>
                  <th className="p-4 text-right font-semibold">Custo</th>
                  <th className="p-4 text-right font-semibold">Venda</th>
                  <th className="p-4 text-right font-semibold">Lucro</th>
                  <th className="p-4 text-center font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-8 text-center text-slate-500">
                      {searchTerm ? "Nenhuma venda encontrada" : "Nenhuma venda registrada ainda"}
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => {
                    const lucro = sale.valor_venda - sale.valor_custo;
                    return (
                      <tr key={sale.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors" data-testid={`sale-row-${sale.id}`}>
                        <td className="p-4 text-sm text-slate-600">{sale.data}</td>
                        <td className="p-4 text-sm font-medium text-slate-900">{sale.produto}</td>
                        <td className="p-4 text-sm text-slate-600">{sale.endereco_cliente}</td>
                        <td className="p-4 text-sm text-slate-600">{sale.data_hora_entrega}</td>
                        <td className="p-4 text-sm text-right font-mono text-slate-900">{formatCurrency(sale.valor_custo)}</td>
                        <td className="p-4 text-sm text-right font-mono text-slate-900">{formatCurrency(sale.valor_venda)}</td>
                        <td className="p-4 text-sm text-right font-mono text-green-600 font-semibold">{formatCurrency(lucro)}</td>
                        <td className="p-4 text-center">
                          <Button
                            data-testid={`btn-delete-${sale.id}`}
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

      <AlertDialog open={!!saleToDelete} onOpenChange={() => setSaleToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a venda do produto "{saleToDelete?.produto}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-cancel-delete">Cancelar</AlertDialogCancel>
            <AlertDialogAction data-testid="btn-confirm-delete" onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}