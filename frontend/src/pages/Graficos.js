import { useState, useEffect } from "react";
import { Calendar, Filter } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { format, parse, isWithinInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#0F172A', '#FACC15', '#3B82F6', '#10B981', '#F97316'];

export default function Graficos() {
  const [sales, setSales] = useState([]);
  const [salesByEmployee, setSalesByEmployee] = useState([]);
  const [periodo, setPeriodo] = useState("mes");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [loading, setLoading] = useState(true);
  const [filteredData, setFilteredData] = useState([]);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const [salesRes, empSalesRes] = await Promise.all([
        axios.get(`${API}/vendas`),
        axios.get(`${API}/vendas/grafico/funcionarios`)
      ]);
      setSales(salesRes.data);
      setSalesByEmployee(empSalesRes.data);
    } catch (error) {
      console.error("Erro ao buscar vendas:", error);
      toast.error("Erro ao carregar dados dos gráficos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  useEffect(() => {
    processData();
  }, [sales, periodo, dataInicio, dataFim]);

  const processData = () => {
    if (sales.length === 0) {
      setFilteredData([]);
      return;
    }

    let filtered = [...sales];

    // Aplicar filtro de data
    if (dataInicio && dataFim) {
      filtered = filtered.filter((sale) => {
        try {
          const saleDate = parse(sale.data, 'dd/MM/yyyy', new Date());
          const inicio = parse(dataInicio, 'yyyy-MM-dd', new Date());
          const fim = parse(dataFim, 'yyyy-MM-dd', new Date());
          return isWithinInterval(saleDate, { start: inicio, end: fim });
        } catch (e) {
          return true;
        }
      });
    }

    // Agrupar por período
    const grouped = {};

    filtered.forEach((sale) => {
      try {
        const saleDate = parse(sale.data, 'dd/MM/yyyy', new Date());
        let key;

        switch (periodo) {
          case "dia":
            key = format(saleDate, 'dd/MM/yyyy', { locale: ptBR });
            break;
          case "semana":
            key = `Semana ${format(startOfWeek(saleDate), 'dd/MM', { locale: ptBR })}`;
            break;
          case "mes":
            key = format(saleDate, 'MMM/yyyy', { locale: ptBR });
            break;
          case "ano":
            key = format(saleDate, 'yyyy', { locale: ptBR });
            break;
          default:
            key = sale.data;
        }

        if (!grouped[key]) {
          grouped[key] = {
            periodo: key,
            vendas: 0,
            receita: 0,
            custo: 0,
            lucro: 0
          };
        }

        grouped[key].vendas += 1;
        grouped[key].receita += sale.valor_venda;
        grouped[key].custo += sale.valor_custo;
        grouped[key].lucro += (sale.valor_venda - sale.valor_custo);
      } catch (e) {
        console.error("Erro ao processar venda:", e);
      }
    });

    const result = Object.values(grouped).sort((a, b) => {
      // Ordenar por período
      return a.periodo.localeCompare(b.periodo);
    });

    setFilteredData(result);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-lg">
          <p className="font-semibold text-slate-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' && entry.name !== 'Vendas' ? formatCurrency(entry.value) : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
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
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Gráficos e Relatórios</h1>
        <p className="text-slate-600 mt-2">Análise detalhada das vendas com filtros personalizados</p>
      </div>

      {/* Filters */}
      <Card className="border-slate-200 shadow-sm" data-testid="filters-card">
        <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="periodo" className="text-slate-700 mb-2 block">Período</Label>
              <Select value={periodo} onValueChange={setPeriodo}>
                <SelectTrigger id="periodo" data-testid="select-periodo">
                  <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dia">Diário</SelectItem>
                  <SelectItem value="semana">Semanal</SelectItem>
                  <SelectItem value="mes">Mensal</SelectItem>
                  <SelectItem value="ano">Anual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dataInicio" className="text-slate-700 mb-2 block">Data Início</Label>
              <Input
                id="dataInicio"
                data-testid="input-data-inicio"
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="bg-white"
              />
            </div>
            <div>
              <Label htmlFor="dataFim" className="text-slate-700 mb-2 block">Data Fim</Label>
              <Input
                id="dataFim"
                data-testid="input-data-fim"
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="bg-white"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <Button
              data-testid="btn-aplicar-filtros"
              onClick={processData}
              className="bg-yellow-400 text-slate-900 hover:bg-yellow-500 font-bold"
            >
              Aplicar Filtros
            </Button>
            <Button
              data-testid="btn-limpar-filtros"
              onClick={() => {
                setDataInicio("");
                setDataFim("");
                setPeriodo("mes");
              }}
              variant="outline"
            >
              Limpar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6">
        {/* Vendas por Período - Bar Chart */}
        <Card className="border-slate-200 shadow-sm" data-testid="chart-vendas-periodo">
          <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-lg font-semibold text-slate-900">Vendas por Período</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="periodo" stroke="#64748B" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748B" style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="vendas" fill="#FACC15" name="Vendas" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Receita e Custo - Line Chart */}
        <Card className="border-slate-200 shadow-sm" data-testid="chart-receita-custo">
          <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-lg font-semibold text-slate-900">Receita vs Custo</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="periodo" stroke="#64748B" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748B" style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line type="monotone" dataKey="receita" stroke="#10B981" name="Receita" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="custo" stroke="#EF4444" name="Custo" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Lucro - Area Chart */}
        <Card className="border-slate-200 shadow-sm" data-testid="chart-lucro">
          <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-lg font-semibold text-slate-900">Evolução do Lucro</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={filteredData}>
                <defs>
                  <linearGradient id="colorLucro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FACC15" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#FACC15" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="periodo" stroke="#64748B" style={{ fontSize: '12px' }} />
                <YAxis stroke="#64748B" style={{ fontSize: '12px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area type="monotone" dataKey="lucro" stroke="#FACC15" fillOpacity={1} fill="url(#colorLucro)" name="Lucro" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Segunda plataforma de gráficos - Visão Mensal */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Análise Mensal Detalhada</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-slate-200 shadow-sm" data-testid="chart-mensal-comparativo">
            <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-lg font-semibold text-slate-900">Comparativo de Performance</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="periodo" stroke="#64748B" style={{ fontSize: '11px' }} />
                  <YAxis stroke="#64748B" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="receita" fill="#3B82F6" name="Receita" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lucro" fill="#10B981" name="Lucro" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm" data-testid="chart-tendencia">
            <CardHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-lg font-semibold text-slate-900">Tendência de Vendas</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={filteredData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="periodo" stroke="#64748B" style={{ fontSize: '11px' }} />
                  <YAxis stroke="#64748B" style={{ fontSize: '12px' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="vendas" stroke="#0F172A" name="Vendas" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}