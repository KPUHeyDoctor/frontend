import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HOSPITAL_CATEGORIES } from './config/constants';
import { ROUTES } from './config/routes';
import Reserdoc from './component/Reserdoc';
import CategoryHospitalPage from './page/CategoryHospitalPage';
import ChooseJoin from './page/ChooseJoin';
import ChooseLogin from './page/ChooseLogin';
import EnterJoin from './page/EnterJoin';
import EnterLogin from './page/EnterLogin';
import EntMainPage from './page/EntMainPage';
import HospitalMapPage from './page/HospitalMapPage';
import MainPage from './page/MainPage';
import MemberJoin from './page/MemberJoin';
import MemberLogin from './page/MemberLogin';
import MyPage from './page/MyPage';
import ReserDoc from './page/ReserDoc';
import ReserTime from './page/ReserTime';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<MainPage />} />
        <Route path={ROUTES.MAP} element={<HospitalMapPage />} />
        <Route path={ROUTES.ENTERPRISE_MAIN} element={<EntMainPage />} />
        <Route path={ROUTES.CHOOSE_LOGIN} element={<ChooseLogin />} />
        <Route path={ROUTES.CHOOSE_JOIN} element={<ChooseJoin />} />
        <Route path={ROUTES.MEMBER_LOGIN} element={<MemberLogin />} />
        <Route path={ROUTES.ENTERPRISE_LOGIN} element={<EnterLogin />} />
        <Route path={ROUTES.MEMBER_JOIN} element={<MemberJoin />} />
        <Route path={ROUTES.ENTERPRISE_JOIN} element={<EnterJoin />} />

        <Route path={ROUTES.RESERVE_DOC_LEGACY} element={<Reserdoc />} />
        <Route path={ROUTES.RESERVE_DOC} element={<ReserDoc />} />
        <Route path={ROUTES.DOCTOR_MODAL} element={<ReserDoc />} />
        <Route path={ROUTES.RESERVE_TIME} element={<ReserTime />} />
        <Route path={ROUTES.TIME_MODAL} element={<ReserTime />} />
        <Route path={ROUTES.MY_PAGE} element={<MyPage />} />

        <Route
          path={ROUTES.CHAT_NAE}
          element={<CategoryHospitalPage category={HOSPITAL_CATEGORIES.NAE} />}
        />
        <Route
          path={ROUTES.CHAT_EBIN}
          element={<CategoryHospitalPage category={HOSPITAL_CATEGORIES.EBIN} />}
        />
        <Route
          path={ROUTES.CHAT_KIDS}
          element={<CategoryHospitalPage category={HOSPITAL_CATEGORIES.KIDS} />}
        />
        <Route
          path={ROUTES.CHAT_BONE}
          element={<CategoryHospitalPage category={HOSPITAL_CATEGORIES.BONE} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
