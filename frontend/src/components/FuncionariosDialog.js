import { useState, useEffect } from "react";
import { Plus, Trash2, Users } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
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

export default function FuncionariosDialog({ open, onOpenChange, onSuccess }) {
  const [employees, setEmployees] = useState([]);
  const [novoNome, setNovoNome] = useState("");
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (open) {
      fetchEmployees();
    }
  }, [open]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/funcionarios`);
      setEmployees(response.data);
    } catch (error) {
      console.error("Erro ao buscar funcionários:", error);
      toast.error("Erro ao carregar funcionários");
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!novoNome.trim()) return;

    try {
      setAdding(true);
      await axios.post(`${API}/funcionarios`, { nome: novoNome });
      toast.success("Funcionário adicionado com sucesso!");
      setNovoNome("");
      fetchEmployees();
      onSuccess();
    } catch (error) {
      console.error("Erro ao adicionar funcionário:", error);
      toast.error("Erro ao adicionar funcionário");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteEmployee = async () => {
    if (!employeeToDelete) return;

    try {
      await axios.delete(`${API}/funcionarios/${employeeToDelete.id}`);
      toast.success("Funcionário removido com sucesso!");
      setEmployeeToDelete(null);
      fetchEmployees();
      onSuccess();
    } catch (error) {
      console.error("Erro ao remover funcionário:", error);
      toast.error("Erro ao remover funcionário");
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg" data-testid="dialog-funcionarios" aria-describedby="funcionarios-description">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-6 h-6" />
              Gestão de Funcionários
            </DialogTitle>
            <p id="funcionarios-description" className="sr-only">Gerenciar funcionários da empresa</p>
          </DialogHeader>

          <form onSubmit={handleAddEmployee} className="flex gap-3 mt-4">
            <div className="flex-1">
              <Input
                data-testid="input-nome-funcionario"
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                placeholder="Nome do funcionário"
                className="bg-white"
                disabled={adding}
              />
            </div>
            <Button
              type="submit"
              data-testid="btn-adicionar-funcionario"
              className="bg-yellow-400 text-slate-900 hover:bg-yellow-500 font-bold"
              disabled={adding || !novoNome.trim()}
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar
            </Button>
          </form>

          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
              Funcionários Cadastrados ({employees.length})
            </h3>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto"></div>
              </div>
            ) : employees.length === 0 ? (
              <Card className="border-slate-200">
                <CardContent className="p-6 text-center text-slate-500">
                  Nenhum funcionário cadastrado ainda
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {employees.map((emp) => (
                  <Card key={emp.id} className="border-slate-200 hover:shadow-md transition-shadow" data-testid={`employee-card-${emp.id}`}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center font-bold text-slate-900">
                          {emp.nome.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900">{emp.nome}</span>
                      </div>
                      <Button
                        data-testid={`btn-delete-employee-${emp.id}`}
                        variant="ghost"
                        size="sm"
                        onClick={() => setEmployeeToDelete(emp)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!employeeToDelete} onOpenChange={() => setEmployeeToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar remoção</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o funcionário "{employeeToDelete?.nome}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-cancel-delete-employee">Cancelar</AlertDialogCancel>
            <AlertDialogAction data-testid="btn-confirm-delete-employee" onClick={handleDeleteEmployee} className="bg-red-600 hover:bg-red-700">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}