import { useState, useEffect } from "react";
import { X, DollarSign } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumericFormat } from 'react-number-format';
import { format } from "date-fns";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function NovaVendaDialog({ open, onOpenChange, onSuccess }) {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    data: format(new Date(), 'dd/MM/yyyy'),
    produto: "",
    valor_custo: "",
    valor_venda: "",
    endereco_cliente: "",
    data_entrega: format(new Date(), 'yyyy-MM-dd'),
    hora_entrega: "09:00",
  });
  const [lucroFuncionarios, setLucroFuncionarios] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      fetchEmployees();
    }
  }, [open]);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${API}/funcionarios`);
      setEmployees(response.data);
      // Inicializar lucro para cada funcionário
      const initialLucro = {};
      response.data.forEach((emp) => {
        initialLucro[emp.id] = "";
      });
      setLucroFuncionarios(initialLucro);
    } catch (error) {
      console.error("Erro ao buscar funcionários:", error);
      toast.error("Erro ao carregar funcionários");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Converter valores de string para número
      const valorCusto = parseFloat(formData.valor_custo.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
      const valorVenda = parseFloat(formData.valor_venda.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;

      // Converter lucro dos funcionários
      const lucroFuncionariosNumerico = {};
      Object.entries(lucroFuncionarios).forEach(([funcId, valor]) => {
        const valorNumerico = parseFloat(valor.toString().replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
        if (valorNumerico > 0) {
          lucroFuncionariosNumerico[funcId] = valorNumerico;
        }
      });

      // Montar data e hora de entrega
      const [ano, mes, dia] = formData.data_entrega.split('-');
      const dataHoraEntrega = `${dia}/${mes}/${ano} ${formData.hora_entrega}`;

      const saleData = {
        data: formData.data,
        produto: formData.produto,
        valor_custo: valorCusto,
        valor_venda: valorVenda,
        endereco_cliente: formData.endereco_cliente,
        data_hora_entrega: dataHoraEntrega,
        lucro_funcionarios: lucroFuncionariosNumerico,
      };

      await axios.post(`${API}/vendas`, saleData);
      toast.success("Venda cadastrada com sucesso!");
      
      // Reset form
      setFormData({
        data: format(new Date(), 'dd/MM/yyyy'),
        produto: "",
        valor_custo: "",
        valor_venda: "",
        endereco_cliente: "",
        data_entrega: format(new Date(), 'yyyy-MM-dd'),
        hora_entrega: "09:00",
      });
      setLucroFuncionarios({});
      
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Erro ao criar venda:", error);
      toast.error("Erro ao cadastrar venda");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-nova-venda" aria-describedby="nova-venda-description">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900">Nova Venda</DialogTitle>
          <p id="nova-venda-description" className="sr-only">Formulário para cadastro de nova venda</p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="data" className="text-slate-700">Data da Venda</Label>
              <Input
                id="data"
                data-testid="input-data-venda"
                value={formData.data}
                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                placeholder="DD/MM/AAAA"
                required
                className="bg-white mt-2"
              />
            </div>

            <div>
              <Label htmlFor="produto" className="text-slate-700">Produto</Label>
              <Input
                id="produto"
                data-testid="input-produto"
                value={formData.produto}
                onChange={(e) => setFormData({ ...formData, produto: e.target.value })}
                placeholder="Nome do produto"
                required
                className="bg-white mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="valor_custo" className="text-slate-700">Valor de Custo</Label>
              <NumericFormat
                id="valor_custo"
                data-testid="input-valor-custo"
                value={formData.valor_custo}
                onValueChange={(values) => {
                  setFormData({ ...formData, valor_custo: values.formattedValue });
                }}
                thousandSeparator="."
                decimalSeparator=","
                prefix="R$ "
                decimalScale={2}
                fixedDecimalScale
                placeholder="R$ 0,00"
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="valor_venda" className="text-slate-700">Valor de Venda</Label>
              <NumericFormat
                id="valor_venda"
                data-testid="input-valor-venda"
                value={formData.valor_venda}
                onValueChange={(values) => {
                  setFormData({ ...formData, valor_venda: values.formattedValue });
                }}
                thousandSeparator="."
                decimalSeparator=","
                prefix="R$ "
                decimalScale={2}
                fixedDecimalScale
                placeholder="R$ 0,00"
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 mt-2"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="endereco" className="text-slate-700">Endereço do Cliente</Label>
            <Input
              id="endereco"
              data-testid="input-endereco"
              value={formData.endereco_cliente}
              onChange={(e) => setFormData({ ...formData, endereco_cliente: e.target.value })}
              placeholder="Endereço completo"
              required
              className="bg-white mt-2"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="data_entrega" className="text-slate-700">Data de Entrega</Label>
              <Input
                id="data_entrega"
                data-testid="input-data-entrega"
                type="date"
                value={formData.data_entrega}
                onChange={(e) => setFormData({ ...formData, data_entrega: e.target.value })}
                required
                className="bg-white mt-2"
              />
            </div>

            <div>
              <Label htmlFor="hora_entrega" className="text-slate-700">Horário de Entrega</Label>
              <Input
                id="hora_entrega"
                data-testid="input-hora-entrega"
                type="time"
                value={formData.hora_entrega}
                onChange={(e) => setFormData({ ...formData, hora_entrega: e.target.value })}
                required
                className="bg-white mt-2"
              />
            </div>
          </div>

          {/* Lucro por Funcionário */}
          {employees.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Distribuição de Lucro</h3>
              <div className="space-y-3">
                {employees.map((emp) => (
                  <div key={emp.id} className="flex items-center gap-4">
                    <Label className="text-slate-700 flex-1">{emp.nome}</Label>
                    <div className="flex-1">
                      <NumericFormat
                        data-testid={`input-lucro-${emp.id}`}
                        value={lucroFuncionarios[emp.id] || ""}
                        onValueChange={(values) => {
                          setLucroFuncionarios({
                            ...lucroFuncionarios,
                            [emp.id]: values.formattedValue
                          });
                        }}
                        thousandSeparator="."
                        decimalSeparator=","
                        prefix="R$ "
                        decimalScale={2}
                        fixedDecimalScale
                        placeholder="R$ 0,00"
                        className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button
              type="button"
              data-testid="btn-cancelar-venda"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              data-testid="btn-salvar-venda"
              className="bg-yellow-400 text-slate-900 hover:bg-yellow-500 font-bold"
              disabled={submitting}
            >
              {submitting ? "Salvando..." : "Salvar Venda"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}