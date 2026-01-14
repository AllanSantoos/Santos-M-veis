import requests
import sys
import json
from datetime import datetime

class SantosMoveisAPITester:
    def __init__(self, base_url="https://vendas-tracker-4.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success:
                try:
                    response_data = response.json()
                    details += f", Response: {json.dumps(response_data, indent=2)[:200]}..."
                except:
                    details += f", Response: {response.text[:100]}..."
            else:
                details += f", Expected: {expected_status}, Response: {response.text[:200]}"

            self.log_test(name, success, details)
            return success, response.json() if success and response.text else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_employee_crud(self):
        """Test employee CRUD operations"""
        print("\n🧑‍💼 Testing Employee Management...")
        
        # Test GET employees (empty initially)
        success, employees = self.run_test(
            "Get Employees (Initial)",
            "GET",
            "funcionarios",
            200
        )
        
        # Test CREATE employee
        test_employee = {"nome": f"João Silva {datetime.now().strftime('%H%M%S')}"}
        success, created_employee = self.run_test(
            "Create Employee",
            "POST",
            "funcionarios",
            200,
            data=test_employee
        )
        
        employee_id = None
        if success and 'id' in created_employee:
            employee_id = created_employee['id']
            
            # Test GET employees (should have 1 now)
            success, employees = self.run_test(
                "Get Employees (After Create)",
                "GET",
                "funcionarios",
                200
            )
            
            # Test DELETE employee
            success, _ = self.run_test(
                "Delete Employee",
                "DELETE",
                f"funcionarios/{employee_id}",
                200
            )
        
        return employee_id

    def test_sales_crud(self, employee_id=None):
        """Test sales CRUD operations"""
        print("\n💰 Testing Sales Management...")
        
        # Test GET sales (empty initially)
        success, sales = self.run_test(
            "Get Sales (Initial)",
            "GET",
            "vendas",
            200
        )
        
        # Create test sale data
        lucro_funcionarios = {}
        if employee_id:
            lucro_funcionarios[employee_id] = 50.0
            
        test_sale = {
            "data": "15/01/2025",
            "produto": "Sofá Moderno",
            "valor_custo": 800.0,
            "valor_venda": 1200.0,
            "endereco_cliente": "Rua das Flores, 123 - São Paulo",
            "data_hora_entrega": "20/01/2025 14:30",
            "lucro_funcionarios": lucro_funcionarios
        }
        
        # Test CREATE sale
        success, created_sale = self.run_test(
            "Create Sale",
            "POST",
            "vendas",
            200,
            data=test_sale
        )
        
        sale_id = None
        if success and 'id' in created_sale:
            sale_id = created_sale['id']
            
            # Test GET specific sale
            success, sale = self.run_test(
                "Get Specific Sale",
                "GET",
                f"vendas/{sale_id}",
                200
            )
            
            # Test GET all sales (should have 1 now)
            success, sales = self.run_test(
                "Get Sales (After Create)",
                "GET",
                "vendas",
                200
            )
            
            # Test DELETE sale
            success, _ = self.run_test(
                "Delete Sale",
                "DELETE",
                f"vendas/{sale_id}",
                200
            )
        
        return sale_id

    def test_sales_stats(self):
        """Test sales statistics endpoint"""
        print("\n📊 Testing Sales Statistics...")
        
        success, stats = self.run_test(
            "Get Sales Stats",
            "GET",
            "vendas/stats/resumo",
            200
        )
        
        if success:
            required_fields = ['total_vendas', 'receita_total', 'lucro_total', 'custo_total', 'ticket_medio']
            missing_fields = [field for field in required_fields if field not in stats]
            
            if missing_fields:
                self.log_test("Sales Stats Fields", False, f"Missing fields: {missing_fields}")
            else:
                self.log_test("Sales Stats Fields", True, "All required fields present")

    def test_chart_endpoints(self):
        """Test chart data endpoints"""
        print("\n📈 Testing Chart Endpoints...")
        
        # Test sales by period
        success, period_data = self.run_test(
            "Get Sales by Period",
            "GET",
            "vendas/grafico/periodo?periodo=mes",
            200
        )
        
        # Test sales by employee
        success, employee_data = self.run_test(
            "Get Sales by Employee",
            "GET",
            "vendas/grafico/funcionarios",
            200
        )

    def test_error_handling(self):
        """Test error handling for invalid requests"""
        print("\n🚫 Testing Error Handling...")
        
        # Test invalid employee ID
        success, _ = self.run_test(
            "Delete Non-existent Employee",
            "DELETE",
            "funcionarios/invalid-id",
            404
        )
        
        # Test invalid sale ID
        success, _ = self.run_test(
            "Get Non-existent Sale",
            "GET",
            "vendas/invalid-id",
            404
        )

    def run_all_tests(self):
        """Run complete test suite"""
        print("🏠 Starting Santos Móveis API Tests...")
        print(f"🌐 Testing against: {self.base_url}")
        
        # Test employee management
        employee_id = self.test_employee_crud()
        
        # Test sales management
        sale_id = self.test_sales_crud(employee_id)
        
        # Test statistics
        self.test_sales_stats()
        
        # Test chart endpoints
        self.test_chart_endpoints()
        
        # Test error handling
        self.test_error_handling()
        
        # Print summary
        print(f"\n📋 Test Summary:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = SantosMoveisAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': tester.tests_run,
            'passed_tests': tester.tests_passed,
            'success_rate': (tester.tests_passed/tester.tests_run*100) if tester.tests_run > 0 else 0,
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())