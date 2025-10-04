import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Filter,
  Download,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

interface SecurityEvent {
  id: string;
  timestamp: string;
  userId: string;
  userEmail: string;
  action: string;
  resource: string;
  result: 'success' | 'failure' | 'warning';
  ipAddress: string;
  userAgent: string;
  details: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export function SecurityAuditLog() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<SecurityEvent[]>([]);
  const [filters, setFilters] = useState({
    result: 'all',
    riskLevel: 'all',
    dateRange: '7d',
    search: ''
  });

  useEffect(() => {
    loadSecurityEvents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [events, filters]);

  const loadSecurityEvents = async () => {
    // Simular carregamento de eventos de segurança
    const mockEvents: SecurityEvent[] = [
      {
        id: '1',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        userId: '1',
        userEmail: 'admin@qrpack.com',
        action: 'LOGIN_SUCCESS',
        resource: 'admin_panel',
        result: 'success',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: 'Login administrativo bem-sucedido',
        riskLevel: 'low'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        userId: 'unknown',
        userEmail: 'hacker@malicious.com',
        action: 'LOGIN_FAILED',
        resource: 'admin_panel',
        result: 'failure',
        ipAddress: '45.123.45.67',
        userAgent: 'curl/7.68.0',
        details: 'Tentativa de login com credenciais inválidas - 5 tentativas em 1 minuto',
        riskLevel: 'high'
      },
      {
        id: '3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        userId: '1',
        userEmail: 'admin@qrpack.com',
        action: 'USER_SUSPENDED',
        resource: 'user_management',
        result: 'success',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: 'Usuário empresa@suspeita.com foi suspenso por atividade suspeita',
        riskLevel: 'medium'
      },
      {
        id: '4',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        userId: '1',
        userEmail: 'admin@qrpack.com',
        action: 'QR_CONFIG_CHANGED',
        resource: 'qr_configuration',
        result: 'success',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        details: 'URL base alterada de exemplo.com para novodominio.com',
        riskLevel: 'medium'
      },
      {
        id: '5',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        userId: 'unknown',
        userEmail: 'unknown',
        action: 'UNAUTHORIZED_ACCESS',
        resource: 'admin_panel',
        result: 'failure',
        ipAddress: '123.45.67.89',
        userAgent: 'Python-requests/2.25.1',
        details: 'Tentativa de acesso direto à API administrativa sem token',
        riskLevel: 'critical'
      }
    ];

    setEvents(mockEvents);
  };

  const applyFilters = () => {
    let filtered = [...events];

    // Filtro por resultado
    if (filters.result !== 'all') {
      filtered = filtered.filter(event => event.result === filters.result);
    }

    // Filtro por nível de risco
    if (filters.riskLevel !== 'all') {
      filtered = filtered.filter(event => event.riskLevel === filters.riskLevel);
    }

    // Filtro por busca
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(event => 
        event.userEmail.toLowerCase().includes(searchLower) ||
        event.action.toLowerCase().includes(searchLower) ||
        event.details.toLowerCase().includes(searchLower) ||
        event.ipAddress.includes(searchLower)
      );
    }

    // Filtro por data
    const now = Date.now();
    const dateRanges = {
      '1d': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      '90d': 90 * 24 * 60 * 60 * 1000
    };

    if (filters.dateRange !== 'all') {
      const range = dateRanges[filters.dateRange as keyof typeof dateRanges];
      filtered = filtered.filter(event => 
        now - new Date(event.timestamp).getTime() <= range
      );
    }

    setFilteredEvents(filtered);
  };

  const getResultIcon = (result: string) => {
    switch (result) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failure':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Eye className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRiskBadge = (riskLevel: string) => {
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };

    return (
      <Badge className={colors[riskLevel as keyof typeof colors]}>
        {riskLevel.toUpperCase()}
      </Badge>
    );
  };

  const exportLogs = () => {
    // Implementar exportação de logs
    const csvContent = [
      ['Timestamp', 'User', 'Action', 'Resource', 'Result', 'IP', 'Risk Level', 'Details'].join(','),
      ...filteredEvents.map(event => [
        event.timestamp,
        event.userEmail,
        event.action,
        event.resource,
        event.result,
        event.ipAddress,
        event.riskLevel,
        `"${event.details}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security_audit_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Log de Auditoria de Segurança
            </CardTitle>
            <CardDescription>
              Monitoramento de eventos de segurança e atividades administrativas
            </CardDescription>
          </div>
          <Button onClick={exportLogs} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {/* Filtros */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Input
            placeholder="Buscar por email, ação, IP..."
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value})}
          />
          
          <Select value={filters.result} onValueChange={(value) => setFilters({...filters, result: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Resultado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Resultados</SelectItem>
              <SelectItem value="success">Sucesso</SelectItem>
              <SelectItem value="failure">Falha</SelectItem>
              <SelectItem value="warning">Aviso</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.riskLevel} onValueChange={(value) => setFilters({...filters, riskLevel: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Nível de Risco" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Níveis</SelectItem>
              <SelectItem value="low">Baixo</SelectItem>
              <SelectItem value="medium">Médio</SelectItem>
              <SelectItem value="high">Alto</SelectItem>
              <SelectItem value="critical">Crítico</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.dateRange} onValueChange={(value) => setFilters({...filters, dateRange: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1d">Último dia</SelectItem>
              <SelectItem value="7d">Últimos 7 dias</SelectItem>
              <SelectItem value="30d">Últimos 30 dias</SelectItem>
              <SelectItem value="90d">Últimos 90 dias</SelectItem>
              <SelectItem value="all">Todos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tabela de Eventos */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Recurso</TableHead>
                <TableHead>Resultado</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>Risco</TableHead>
                <TableHead>Detalhes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.map((event, index) => (
                <motion.tr
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <TableCell className="font-mono text-xs">
                    {new Date(event.timestamp).toLocaleString('pt-BR')}
                  </TableCell>
                  <TableCell>{event.userEmail}</TableCell>
                  <TableCell className="font-medium">{event.action}</TableCell>
                  <TableCell>{event.resource}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getResultIcon(event.result)}
                      <span className="capitalize">{event.result}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{event.ipAddress}</TableCell>
                  <TableCell>{getRiskBadge(event.riskLevel)}</TableCell>
                  <TableCell className="max-w-xs truncate" title={event.details}>
                    {event.details}
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Nenhum evento encontrado com os filtros aplicados.
          </div>
        )}
      </CardContent>
    </Card>
  );
}