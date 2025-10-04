import React, { useState, useEffect } from 'react';
import { runAllTests, testUserLogin, createDemoUser } from '../lib/supabaseTest';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface TestResults {
  connection: boolean;
  auth: boolean;
  config: boolean;
  errors: string[];
  demoUser?: {
    success: boolean;
    message?: string;
    error?: string;
    user?: any;
  };
}

export default function SupabaseTest() {
  const [testResults, setTestResults] = useState<TestResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginTest, setLoginTest] = useState<any>(null);

  const runTests = async () => {
    setIsLoading(true);
    try {
      const results = await runAllTests();
      setTestResults(results);
    } catch (error) {
      console.error('Erro ao executar testes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const testLogin = async () => {
    setIsLoading(true);
    try {
      const result = await testUserLogin('admin@demo.com', 'admin123');
      setLoginTest(result);
    } catch (error) {
      console.error('Erro ao testar login:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createUser = async () => {
    setIsLoading(true);
    try {
      const result = await createDemoUser();
      console.log('Resultado da criação:', result);
      // Executar testes novamente após criar usuário
      await runTests();
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    runTests();
  }, []);

  const StatusIcon = ({ status }: { status: boolean }) => {
    return status ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Testes do Supabase</h1>
        <Button onClick={runTests} disabled={isLoading}>
          {isLoading ? (
            <RefreshCw className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Executar Testes
        </Button>
      </div>

      {testResults && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Resultados dos Testes de Conexão */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Status da Conexão
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span>Configuração</span>
                <div className="flex items-center gap-2">
                  <StatusIcon status={testResults.config} />
                  <Badge variant={testResults.config ? 'default' : 'destructive'}>
                    {testResults.config ? 'OK' : 'Erro'}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span>Conexão</span>
                <div className="flex items-center gap-2">
                  <StatusIcon status={testResults.connection} />
                  <Badge variant={testResults.connection ? 'default' : 'destructive'}>
                    {testResults.connection ? 'OK' : 'Erro'}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span>Autenticação</span>
                <div className="flex items-center gap-2">
                  <StatusIcon status={testResults.auth} />
                  <Badge variant={testResults.auth ? 'default' : 'destructive'}>
                    {testResults.auth ? 'OK' : 'Erro'}
                  </Badge>
                </div>
              </div>

              {testResults.errors.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold text-red-600 mb-2">Erros:</h4>
                  <ul className="space-y-1">
                    {testResults.errors.map((error, index) => (
                      <li key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        {error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resultados do Usuário Demo */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Usuário de Demonstração
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {testResults.demoUser && (
                <>
                  <div className="flex items-center justify-between">
                    <span>Status</span>
                    <div className="flex items-center gap-2">
                      <StatusIcon status={testResults.demoUser.success} />
                      <Badge variant={testResults.demoUser.success ? 'default' : 'destructive'}>
                        {testResults.demoUser.success ? 'OK' : 'Erro'}
                      </Badge>
                    </div>
                  </div>
                  
                  {testResults.demoUser.message && (
                    <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      {testResults.demoUser.message}
                    </div>
                  )}
                  
                  {testResults.demoUser.error && (
                    <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                      {testResults.demoUser.error}
                    </div>
                  )}
                  
                  {testResults.demoUser.user && (
                    <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
                      Email: {testResults.demoUser.user.email}
                    </div>
                  )}
                </>
              )}
              
              <div className="space-y-2">
                <Button onClick={createUser} disabled={isLoading} className="w-full">
                  Criar Usuário Demo
                </Button>
                <Button onClick={testLogin} disabled={isLoading} variant="outline" className="w-full">
                  Testar Login
                </Button>
              </div>
              
              {loginTest && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Resultado do Login:</h4>
                  <div className={`text-sm p-2 rounded ${
                    loginTest.success ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
                  }`}>
                    {loginTest.success ? 
                      `Login realizado com sucesso: ${loginTest.user?.email}` : 
                      `Erro: ${loginTest.error}`
                    }
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Informações de Configuração */}
      <Card>
        <CardHeader>
          <CardTitle>Configuração Atual</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 text-sm">
            <div><strong>URL Supabase:</strong> {import.meta.env.VITE_SUPABASE_URL}</div>
            <div><strong>Chave Configurada:</strong> {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Sim' : 'Não'}</div>
            <div><strong>Credenciais Demo:</strong> admin@demo.com / admin123</div>
          </div>
        </CardContent>
      </Card>

      {/* Link para Login */}
      <Card>
        <CardHeader>
          <CardTitle>Testar Autenticação</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Use as credenciais de demonstração para testar o login:
          </p>
          <Button asChild>
            <a href="/admin/login">Ir para Login</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}