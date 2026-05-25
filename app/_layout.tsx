import MonthHeader from '@/src/components/MonthHeader';
import { BudgetProvider } from '@/src/context/BudgetContext';
import { CashflowProvider } from '@/src/context/CashflowContext';
import { CategoryProvider } from '@/src/context/CategoryContext';
import { MonthProvider } from '@/src/context/MonthContext';
import { TargetsProvider } from '@/src/context/TargetsContext';
import { Drawer } from 'expo-router/drawer';


export default function Layout() {

  return (
    <CategoryProvider>
      <MonthProvider>
        <CashflowProvider>
          <BudgetProvider>
            <TargetsProvider>
              <Drawer
                screenOptions={{
                  headerTitle: () => <MonthHeader />,

                }}
              >
                <Drawer.Screen
                  name="home"
                  options={{
                    drawerLabel: 'Etusivu',
                    title: '',
                  }}
                />

                <Drawer.Screen
                  name="cashflow"
                  options={{
                    drawerLabel: 'Tulot ja menot',
                    title: '',
                  }}
                />

                <Drawer.Screen
                  name="budget"
                  options={{
                    drawerLabel: 'Budjetti',
                    title: '',
                  }}
                />

                <Drawer.Screen
                  name="targets"
                  options={{
                    drawerLabel: 'Tavoitteet',
                    title: '',
                  }}
                />
              </Drawer>
            </TargetsProvider>
          </BudgetProvider>
        </CashflowProvider>
      </MonthProvider>
    </CategoryProvider>
  );
}
