const PHONE_DIGITS_REGEX = /^\d{9,15}$/;
const RRN_DIGITS_REGEX = /^\d{13}$/;
const ENTERPRISE_ID_REGEX = /^[A-Za-z0-9_.-]{3,100}$/;
const MIN_ENTERPRISE_PASSWORD_LENGTH = 8;

/**
 * Input sanitizer & validator for member and enterprise authentication forms.
 */
export class AuthValidator {
  static stripHyphens(value) {
    return typeof value === 'string' ? value.replace(/-/g, '').trim() : '';
  }

  static validateMemberLogin({ phoneNum, rrNum }) {
    const cleanPhone = AuthValidator.stripHyphens(phoneNum);
    const cleanRr = AuthValidator.stripHyphens(rrNum);

    if (!cleanPhone) {
      return { valid: false, message: '전화번호를 입력해주세요.' };
    }
    if (!PHONE_DIGITS_REGEX.test(cleanPhone)) {
      return { valid: false, message: '올바른 전화번호 형식(숫자 9~15자리)을 입력해주세요.' };
    }
    if (!cleanRr) {
      return { valid: false, message: '주민등록번호를 입력해주세요.' };
    }
    if (!RRN_DIGITS_REGEX.test(cleanRr)) {
      return { valid: false, message: '주민등록번호 13자리를 정확히 입력해주세요.' };
    }
    return {
      valid: true,
      payload: { phoneNum: cleanPhone, rrNum: cleanRr },
    };
  }

  static validateMemberJoin({ userName, phoneNum, phoneNumToCheck, rrNum, rrNumToCheck }) {
    const trimmedName = (userName || '').trim();
    const cleanPhone = AuthValidator.stripHyphens(phoneNum);
    const cleanPhoneCheck = AuthValidator.stripHyphens(phoneNumToCheck);
    const cleanRr = AuthValidator.stripHyphens(rrNum);
    const cleanRrCheck = AuthValidator.stripHyphens(rrNumToCheck);

    if (!trimmedName || trimmedName.length > 100) {
      return { valid: false, message: '이름을 입력해주세요.' };
    }
    if (!cleanPhone) {
      return { valid: false, message: '전화번호를 입력해주세요.' };
    }
    if (!PHONE_DIGITS_REGEX.test(cleanPhone)) {
      return { valid: false, message: '올바른 전화번호 형식(숫자 9~15자리)을 입력해주세요.' };
    }
    if (!cleanRr) {
      return { valid: false, message: '주민등록번호를 입력해주세요.' };
    }
    if (!RRN_DIGITS_REGEX.test(cleanRr)) {
      return { valid: false, message: '주민등록번호 13자리를 정확히 입력해주세요.' };
    }
    if (cleanPhone !== cleanPhoneCheck) {
      return { valid: false, message: '전화번호를 확인해주세요.' };
    }
    if (cleanRr !== cleanRrCheck) {
      return { valid: false, message: '주민등록번호를 확인해주세요.' };
    }

    return {
      valid: true,
      payload: {
        userName: trimmedName,
        phoneNum: cleanPhone,
        rrNum: cleanRr,
      },
    };
  }

  static validateEnterpriseLogin({ enterpriseId, enterprisePw }) {
    const trimmedId = (enterpriseId || '').trim();
    if (!trimmedId) {
      return { valid: false, message: '병원아이디를 입력해주세요.' };
    }
    if (!enterprisePw) {
      return { valid: false, message: '병원비밀번호를 입력해주세요.' };
    }
    return {
      valid: true,
      payload: {
        enterpriseId: trimmedId,
        enterprisePw,
      },
    };
  }

  static validateEnterpriseJoin({
    enterpriseName,
    enterpriseId,
    enterprisePw,
    enterprisePwToCheck,
  }) {
    const requiredFields = [
      ['enterpriseName', enterpriseName, '병원 이름을 입력해주세요.'],
      ['enterpriseId', enterpriseId, '병원아이디를 입력해주세요.'],
      ['enterprisePw', enterprisePw, '병원비밀번호를 입력해주세요.'],
      ['enterprisePwToCheck', enterprisePwToCheck, '병원비밀번호 확인을 입력해주세요.'],
    ];

    for (const [, value, message] of requiredFields) {
      if (!value || !String(value).trim()) {
        return { valid: false, message };
      }
    }

    const trimmedId = enterpriseId.trim();
    if (!ENTERPRISE_ID_REGEX.test(trimmedId)) {
      return {
        valid: false,
        message: '병원아이디는 3자 이상의 영문, 숫자, 특수문자(._-)만 사용할 수 있습니다.',
      };
    }

    if (enterprisePw !== enterprisePwToCheck) {
      return { valid: false, message: '비밀번호가 일치하지 않습니다.' };
    }

    if (String(enterprisePw).length < MIN_ENTERPRISE_PASSWORD_LENGTH) {
      return {
        valid: false,
        message: `병원비밀번호는 최소 ${MIN_ENTERPRISE_PASSWORD_LENGTH}자 이상 입력해주세요.`,
      };
    }

    return {
      valid: true,
      payload: {
        enterpriseName: enterpriseName.trim(),
        enterpriseId: trimmedId,
        enterprisePw,
      },
    };
  }
}
