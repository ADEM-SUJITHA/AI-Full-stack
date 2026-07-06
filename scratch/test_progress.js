async function testProgress() {
  const loginRes = await fetch('https://brillon-tasks-1.onrender.com/api/v1/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@lms.com', password: 'adminpassword123' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.token || loginData.token;

  const enrollsRes = await fetch('https://brillon-tasks-1.onrender.com/api/v1/enrollments/me', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const enrollsBody = await enrollsRes.json();
  const enrolls = enrollsBody.data || enrollsBody;
  
  const enrollment = enrolls[0];
  const enrollId = enrollment._id;
  const courseId = enrollment.courseId?._id || enrollment.courseId;
  console.log("Completed SubModules:", enrollment.completedSubModules);
  console.log("Completed Modules:", enrollment.completedModules);
  console.log("Current Progress:", enrollment.progressPercentage);

  // Get modules
  const modulesRes = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/modules?courseId=${courseId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const modules = (await modulesRes.json()).data;
  
  // Get all submodules across all modules
  let allSubModuleIds = [];
  for (const mod of modules) {
    const subRes = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/sub-modules?moduleId=${mod._id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const subs = (await subRes.json()).data;
    for (const sub of subs) {
      allSubModuleIds.push(sub._id);
    }
  }

  console.log("All SubModule IDs:", allSubModuleIds);

  const uncompletedId = allSubModuleIds.find(id => !enrollment.completedSubModules.includes(id));
  console.log("Selected Uncompleted SubModule ID:", uncompletedId);

  if (!uncompletedId) {
    console.log("All submodules are already completed!");
    return;
  }

  // Call update progress
  const updateRes = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/enrollments/${enrollId}/progress`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` 
    },
    body: JSON.stringify({ subModuleId: uncompletedId })
  });
  const updateBody = await updateRes.json();
  console.log("Update Response Status:", updateRes.status);
  console.log("Update Response Body:", JSON.stringify(updateBody, null, 2));
}

testProgress();
