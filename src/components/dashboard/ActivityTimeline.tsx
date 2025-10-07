// Timeline das ações realizadas pela empresa
interface CompanyActivity {
  action: string;
  resourceType: string;
  description: string;
  timestamp: Date;
  metadata: any;
}