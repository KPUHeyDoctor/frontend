import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { AuthValidator } from '../domain/AuthValidator';
import { authService } from '../services';
import joinImg from '../img/join.png';
import styles from './MemJoin.module.css';

function MemJoin() {
  const navigate = useNavigate();
  const [member, setMember] = useState({
    userName: '',
    phoneNum: '',
    phoneNumToCheck: '',
    rrNum: '',
    rrNumToCheck: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setMember((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validation = AuthValidator.validateMemberJoin(member);
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.joinMember(validation.payload);
      if (result.ok) {
        alert('회원가입이 완료되었습니다.');
        navigate(ROUTES.MEMBER_LOGIN, { replace: true });
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert(error?.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.bg}>
      <div className={styles.join}>
        <img src={joinImg} alt="회원가입" />
      </div>

      <form onSubmit={handleSubmit}>
        <h4 className={styles.name}>
          <label htmlFor="member-join-name">이름</label>
        </h4>
        <input
          type="text"
          id="member-join-name"
          className={styles.username}
          value={member.userName}
          required
          autoComplete="name"
          placeholder="이름"
          onChange={handleChange('userName')}
        />

        <h4 className={styles.id}>
          <label htmlFor="member-join-phone">전화번호</label>
        </h4>
        <input
          type="tel"
          id="member-join-phone"
          className={styles.phonenum}
          value={member.phoneNum}
          required
          autoComplete="tel"
          placeholder="010-0000-0000"
          onChange={handleChange('phoneNum')}
        />

        <h4 className={styles.id}>
          <label htmlFor="member-join-phone-confirm">전화번호 확인</label>
        </h4>
        <input
          type="tel"
          id="member-join-phone-confirm"
          className={styles.phonenum}
          value={member.phoneNumToCheck}
          required
          autoComplete="off"
          placeholder="동일한 전화번호를 입력해주세요."
          onChange={handleChange('phoneNumToCheck')}
        />

        <h4 className={styles.pw}>
          <label htmlFor="member-join-rrn">주민등록번호</label>
        </h4>
        <input
          type="password"
          id="member-join-rrn"
          className={styles.rrnum}
          value={member.rrNum}
          required
          autoComplete="off"
          placeholder="000000-0000000"
          onChange={handleChange('rrNum')}
        />

        <h4 className={styles.pw}>
          <label htmlFor="member-join-rrn-confirm">주민등록번호 확인</label>
        </h4>
        <input
          type="password"
          id="member-join-rrn-confirm"
          className={styles.rrnum}
          value={member.rrNumToCheck}
          required
          autoComplete="off"
          placeholder="동일한 주민등록번호를 입력해주세요."
          onChange={handleChange('rrNumToCheck')}
        />

        <button type="submit" className={styles.joinbtn} disabled={isSubmitting}>
          JOIN
        </button>
      </form>
    </div>
  );
}

export default MemJoin;
